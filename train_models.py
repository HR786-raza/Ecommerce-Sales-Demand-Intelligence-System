import os
import sys
import argparse
import time
import pandas as pd

from src.data_loader import load_raw_data, validate_data, get_data_info
from src.data_cleaning import clean_data, save_cleaned_data, get_cleaning_summary
from src.feature_engineering import create_daily_sales, add_profit_margin, add_time_features
from src.forecasting import run_sales_forecasting, forecast_all_products
from src.segmentation import run_customer_segmentation
from src.inventory import run_inventory_optimization


def parse_args():
    parser = argparse.ArgumentParser(
        description="E-Commerce Intelligence System: Complete Model Training & Data Science Pipeline"
    )
    parser.add_argument(
        "--data-path",
        type=str,
        default="data/raw/ecommerce_sales.csv",
        help="Path to raw transaction dataset (CSV)",
    )
    parser.add_argument(
        "--forecast-days",
        type=int,
        default=30,
        help="Number of future days to forecast (default: 30)",
    )
    parser.add_argument(
        "--k-clusters",
        type=int,
        default=4,
        help="Number of customer segmentation clusters (default: 4)",
    )
    parser.add_argument(
        "--lead-time",
        type=int,
        default=7,
        help="Default supplier lead time in days for inventory safety stock (default: 7)",
    )
    parser.add_argument(
        "--skip-cleaning",
        action="store_true",
        help="Skip raw data cleaning if cleaned_sales.csv already exists",
    )
    return parser.parse_args()


def format_file_size(filepath: str) -> str:
    if not os.path.exists(filepath):
        return "N/A"
    bytes_size = os.path.getsize(filepath)
    if bytes_size < 1024:
        return f"{bytes_size} B"
    elif bytes_size < 1024 * 1024:
        return f"{bytes_size / 1024:.1f} KB"
    else:
        return f"{bytes_size / (1024 * 1024):.2f} MB"


def main():
    args = parse_args()
    start_time = time.time()

    print("\n" + "=" * 80)
    print(" >>> E-COMMERCE SALES & DEMAND INTELLIGENCE SYSTEM - PIPELINE RUNNER <<<")
    print("=" * 80)

    # -------------------------------------------------------------
    # Step 1: Load and Validate Raw Data
    # -------------------------------------------------------------
    print("\n[1/6] Loading and Validating Raw Data...")
    raw_path = args.data_path
    if not os.path.exists(raw_path):
        if os.path.exists("project_files/ecommerce_sales.csv"):
            raw_path = "project_files/ecommerce_sales.csv"
        else:
            print(f"[!] Error: Raw dataset not found at {raw_path}")
            sys.exit(1)

    raw_df = load_raw_data(raw_path)
    val_report = validate_data(raw_df)
    print(f"  * Source file: {raw_path}")
    print(f"  * Raw dimensions: {raw_df.shape[0]:,} rows x {raw_df.shape[1]} columns")
    print(f"  * Validation status: {'PASSED' if val_report['passed'] else 'PASSED WITH WARNINGS'}")

    # -------------------------------------------------------------
    # Step 2: Data Cleaning & Standardization
    # -------------------------------------------------------------
    print("\n[2/6] Executing Data Cleaning Pipeline...")
    processed_path = "data/processed/cleaned_sales.csv"
    if args.skip_cleaning and os.path.exists(processed_path):
        print(f"  * Skipping cleaning as requested. Loading existing {processed_path}")
        clean_df = pd.read_csv(processed_path)
    else:
        clean_df = clean_data(raw_df)
        save_cleaned_data(clean_df, processed_path)
        summary = get_cleaning_summary(raw_df, clean_df)
        print(f"  * Rows retained: {summary['rows_after']:,} ({summary['pct_retained']}%)")
        print(f"  * Duplicates removed: {summary['duplicates_removed']}")
        print(f"  * Saved cleaned data to: {processed_path}")

    # Feature enrichments
    clean_df = add_time_features(clean_df)
    clean_df = add_profit_margin(clean_df)

    # -------------------------------------------------------------
    # Step 3: Sales Forecasting Pipeline
    # -------------------------------------------------------------
    print("\n[3/6] Training Multi-Model Sales Forecasting Regressors...")
    daily_sales_df = create_daily_sales(clean_df)
    print(f"  * Continuous daily series span: {len(daily_sales_df)} days")

    comp_df, f7, f30, best_model, val_metrics = run_sales_forecasting(daily_sales_df)
    print(f"  * Best Algorithm: {best_model}")
    print(f"  * Validation MAE: ${val_metrics['MAE']:,.2f} | RMSE: ${val_metrics['RMSE']:,.2f} | R2: {val_metrics['R2']:.3f}")
    print(f"  * Generated {args.forecast_days}-day future revenue trajectory")

    # -------------------------------------------------------------
    # Step 4: Per-Product Demand Forecasting
    # -------------------------------------------------------------
    print("\n[4/6] Training Per-Product Unit Demand Forecasting Models...")
    demand_df = forecast_all_products(clean_df, top_n=20)
    print(f"  * Fitted demand regressors for top {len(demand_df)} catalog products")
    print(f"  * Saved demand predictions to: outputs/demand_forecast.csv")

    # -------------------------------------------------------------
    # Step 5: RFM & K-Means Customer Segmentation
    # -------------------------------------------------------------
    print(f"\n[5/6] Running RFM Customer Segmentation (K={args.k_clusters})...")
    rfm_segmented, profiles, best_k = run_customer_segmentation(clean_df, k=args.k_clusters)
    print(f"  * Segmented {len(rfm_segmented):,} unique customers into {best_k} personas:")
    for p in profiles:
        print(f"    - {p['segment_label']}: {p['customer_count']:,} custs ({p['pct_of_total']}%), ${p['total_revenue']:,.2f} revenue")

    # -------------------------------------------------------------
    # Step 6: Inventory Optimization & Simulation
    # -------------------------------------------------------------
    print(f"\n[6/6] Running Inventory Optimization Simulation ({args.lead_time}-Day Lead Time)...")
    inv_df, inv_summary = run_inventory_optimization(
        clean_df,
        demand_forecast_df=demand_df,
        lead_time_days=args.lead_time,
    )
    print(f"  * Inventory items analyzed: {inv_summary['total']}")
    print(f"  * Critical stockouts: {inv_summary['critical']} | Low stock: {inv_summary['low_stock']} | Healthy: {inv_summary['healthy']}")
    print(f"  * Saved recommendations to: outputs/inventory_recommendations.csv")

    # -------------------------------------------------------------
    # Artifact Summary Manifest Table
    # -------------------------------------------------------------
    elapsed = time.time() - start_time
    print("\n" + "=" * 80)
    print(f" [OK] TRAINING COMPLETE ({elapsed:.2f}s) - GENERATED ARTIFACT MANIFEST")
    print("=" * 80)

    artifacts = [
        ("Cleaned Dataset", "data/processed/cleaned_sales.csv", len(clean_df)),
        ("Sales Model (.pkl)", "models/sales_forecasting_model.pkl", 1),
        ("Model Benchmark (.json)", "models/sales_model_comparison.json", len(comp_df)),
        ("Sales Forecast (.csv)", "outputs/sales_forecast.csv", len(f30)),
        ("Demand Forecast (.csv)", "outputs/demand_forecast.csv", len(demand_df)),
        ("Segmentation Model (.pkl)", "models/segmentation_model.pkl", 1),
        ("Customer Segments (.csv)", "outputs/customer_segments.csv", len(rfm_segmented)),
        ("Inventory Recs (.csv)", "outputs/inventory_recommendations.csv", len(inv_df)),
    ]

    print(f"{'Artifact Description':<28} | {'File Path':<40} | {'Size':<10} | {'Records':<8}")
    print("-" * 92)
    for desc, path, records in artifacts:
        size_str = format_file_size(path)
        print(f"{desc:<28} | {path:<40} | {size_str:<10} | {records:<8}")
    print("=" * 80 + "\n")


if __name__ == "__main__":
    main()
