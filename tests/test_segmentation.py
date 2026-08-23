import pytest
import pandas as pd
import numpy as np
from src.segmentation import (
    preprocess_rfm,
    train_kmeans,
    profile_clusters,
    compute_pca_for_viz,
    run_customer_segmentation,
)


def test_preprocess_rfm_scaling():
    rfm_df = pd.DataFrame({
        'Customer_ID': [f'C{i}' for i in range(10)],
        'recency': [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
        'frequency': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        'monetary': [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000],
        'avg_order_value': [100, 100, 100, 100, 100, 100, 100, 100, 100, 100],
    })
    X_scaled, scaler = preprocess_rfm(rfm_df)
    assert X_scaled.shape == (10, 4)
    # Check approximately zero mean
    assert np.abs(X_scaled.mean(axis=0)).max() < 1e-5


def test_kmeans_reproducibility():
    np.random.seed(42)
    X = np.random.randn(50, 4)
    km1, labels1 = train_kmeans(X, k=3)
    km2, labels2 = train_kmeans(X, k=3)
    assert np.array_equal(labels1, labels2)


def test_cluster_profiling_and_labeling():
    rfm_df = pd.DataFrame({
        'Customer_ID': ['C1', 'C2', 'C3', 'C4'],
        'recency': [10, 50, 200, 300],
        'frequency': [10, 5, 2, 1],
        'monetary': [5000, 2000, 300, 100],
        'avg_order_value': [500, 400, 150, 100],
    })
    labels = np.array([0, 1, 2, 3])
    label_map, profiles = profile_clusters(rfm_df, labels)
    assert len(label_map) == 4
    assert len(profiles) == 4
    # Highest monetary should be Champions (VIP)
    assert 'Champions (VIP)' in label_map.values()


def test_pca_components_shape():
    rfm_df = pd.DataFrame({
        'Customer_ID': ['C1', 'C2', 'C3', 'C4'],
        'recency': [10, 50, 200, 300],
        'frequency': [10, 5, 2, 1],
        'monetary': [5000, 2000, 300, 100],
        'avg_order_value': [500, 400, 150, 100],
    })
    X_scaled, _ = preprocess_rfm(rfm_df)
    labels = np.array([0, 1, 2, 3])
    label_map = {0: 'VIP', 1: 'Loyal', 2: 'New', 3: 'At Risk'}
    res = compute_pca_for_viz(X_scaled, rfm_df, labels, label_map)
    assert 'pca_x' in res.columns
    assert 'pca_y' in res.columns
    assert 'segment_label' in res.columns
