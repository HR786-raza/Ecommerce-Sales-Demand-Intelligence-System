import os
import logging
from typing import Dict, Any, Tuple, Optional, List
import pandas as pd
import numpy as np
import joblib

from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score

from src.feature_engineering import compute_rfm

logger = logging.getLogger(__name__)

RFM_FEATURE_COLS = ['recency', 'frequency', 'monetary', 'avg_order_value']


def preprocess_rfm(rfm_df: pd.DataFrame) -> Tuple[np.ndarray, StandardScaler]:
    """
    Standardize RFM features using StandardScaler for distance-based clustering.
    """
    df_features = rfm_df[RFM_FEATURE_COLS].copy()
    # Log transform monetary and recency if needed to reduce skew, or scale directly
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(df_features)
    return X_scaled, scaler


def find_optimal_k(
    X_scaled: np.ndarray,
    k_range: range = range(2, 8),
) -> Tuple[int, Dict[int, float]]:
    """
    Evaluate silhouette scores across cluster counts to identify optimal k.
    """
    scores: Dict[int, float] = {}
    best_k = 4
    best_score = -1.0

    for k in k_range:
        kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
        labels = kmeans.fit_predict(X_scaled)
        score = float(silhouette_score(X_scaled, labels))
        scores[k] = round(score, 4)
        if score > best_score:
            best_score = score
            best_k = k

    logger.info(f"Optimal K search results: {scores} (Best K: {best_k})")
    return best_k, scores


def train_kmeans(X_scaled: np.ndarray, k: int = 4) -> Tuple[KMeans, np.ndarray]:
    """
    Fit K-Means clustering algorithm with fixed random seed.
    """
    kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
    labels = kmeans.fit_predict(X_scaled)
    return kmeans, labels


def profile_clusters(
    rfm_df: pd.DataFrame,
    cluster_labels: np.ndarray,
) -> Tuple[Dict[int, str], List[Dict[str, Any]]]:
    """
    Compute cluster centroids and map algorithm clusters to intuitive business segments:
    - 'Champions (VIP)'
    - 'Loyal Customers'
    - 'Promising / New'
    - 'At Risk / Churning'
    """
    df = rfm_df.copy()
    df['cluster'] = cluster_labels
    total_customers = len(df)
    total_revenue = df['monetary'].sum()

    grouped = df.groupby('cluster').agg(
        customer_count=('Customer_ID', 'count'),
        avg_recency=('recency', 'mean'),
        avg_frequency=('frequency', 'mean'),
        avg_monetary=('monetary', 'mean'),
        total_monetary=('monetary', 'sum'),
    ).reset_index()

    # Determine rankings for labeling
    grouped['m_rank'] = grouped['avg_monetary'].rank(ascending=False)
    grouped['r_rank'] = grouped['avg_recency'].rank(ascending=True) # lower recency is more recent

    label_map: Dict[int, str] = {}
    profiles: List[Dict[str, Any]] = []

    # Assign dynamic business personas based on ranked behavior
    for _, r in grouped.iterrows():
        cluster_id = int(r['cluster'])
        m_rank = int(r['m_rank'])
        r_rank = int(r['r_rank'])

        if m_rank == 1:
            label = "Champions (VIP)"
        elif r_rank == 1:
            label = "Promising / New"
        elif r_rank == len(grouped):
            label = "At Risk / Churning"
        else:
            label = "Loyal Customers"

        # Handle duplicate labels if any
        if label in label_map.values():
            label = f"{label} #{cluster_id + 1}"

        label_map[cluster_id] = label

        profiles.append({
            "cluster_id": cluster_id,
            "segment_label": label,
            "customer_count": int(r['customer_count']),
            "avg_recency_days": round(float(r['avg_recency']), 1),
            "avg_frequency": round(float(r['avg_frequency']), 1),
            "avg_monetary": round(float(r['avg_monetary']), 2),
            "total_revenue": round(float(r['total_monetary']), 2),
            "pct_of_total": float(round((float(r['customer_count']) / total_customers) * 100, 2)),
            "pct_of_revenue": float(round((float(r['total_monetary']) / total_revenue) * 100, 2)),
        })

    return label_map, profiles


def compute_pca_for_viz(
    X_scaled: np.ndarray,
    rfm_df: pd.DataFrame,
    cluster_labels: np.ndarray,
    label_map: Dict[int, str],
) -> pd.DataFrame:
    """
    Project 4D RFM feature space to 2D PCA components for interactive visualization.
    """
    pca = PCA(n_components=2, random_state=42)
    pca_coords = pca.fit_transform(X_scaled)

    df = rfm_df.copy()
    df['cluster'] = cluster_labels
    df['segment_label'] = df['cluster'].map(label_map)
    df['pca_x'] = np.round(pca_coords[:, 0], 3)
    df['pca_y'] = np.round(pca_coords[:, 1], 3)

    return df


def save_segmentation_artifacts(
    kmeans_model: KMeans,
    scaler: StandardScaler,
    rfm_with_segments: pd.DataFrame,
    profiles: List[Dict[str, Any]],
    label_map: Dict[int, str],
    output_dir: str = 'models/',
) -> None:
    """
    Persist segmentation model and output CSV for API consumption.
    """
    os.makedirs(output_dir, exist_ok=True)
    os.makedirs('outputs', exist_ok=True)

    # Save fitted model package
    model_path = os.path.join(output_dir, 'segmentation_model.pkl')
    joblib.dump({
        'kmeans': kmeans_model,
        'scaler': scaler,
        'profiles': profiles,
        'label_map': label_map,
    }, model_path)

    # Save enriched customer segmentation CSV
    rfm_with_segments.to_csv('outputs/customer_segments.csv', index=False)
    logger.info("✅ Segmentation model and customer_segments.csv saved successfully.")


def load_segmentation_model(path: str = 'models/segmentation_model.pkl') -> Optional[Dict[str, Any]]:
    """Load fitted segmentation artifact package."""
    if not os.path.exists(path):
        return None
    try:
        return joblib.load(path)
    except Exception as e:
        logger.error(f"Failed to load segmentation model: {e}")
        return None


def run_customer_segmentation(
    df: pd.DataFrame,
    k: Optional[int] = 4,
) -> Tuple[pd.DataFrame, List[Dict[str, Any]], int]:
    """
    Execute full customer segmentation pipeline:
    - RFM computation
    - StandardScaler preprocessing
    - Optimal K search (or user-specified k)
    - K-Means model training
    - Business profiling and Persona labeling
    - 2D PCA projection
    - Artifact persistence
    """
    rfm_df = compute_rfm(df)
    X_scaled, scaler = preprocess_rfm(rfm_df)

    if k is None:
        best_k, _ = find_optimal_k(X_scaled)
    else:
        best_k = k

    kmeans_model, cluster_labels = train_kmeans(X_scaled, k=best_k)
    label_map, profiles = profile_clusters(rfm_df, cluster_labels)
    rfm_with_segments = compute_pca_for_viz(X_scaled, rfm_df, cluster_labels, label_map)

    save_segmentation_artifacts(
        kmeans_model,
        scaler,
        rfm_with_segments,
        profiles,
        label_map,
    )

    return rfm_with_segments, profiles, best_k
