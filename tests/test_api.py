import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_health_endpoint():
    r = client.get('/health')
    assert r.status_code == 200
    assert r.json()['status'] == 'ok'


def test_kpis_endpoint():
    r = client.get('/api/kpis')
    assert r.status_code == 200
    data = r.json()
    assert 'total_revenue' in data
    assert 'total_profit' in data
    assert 'profit_margin' in data
    assert data['total_revenue'] > 0


def test_sales_trend_periods():
    for p in ['daily', 'weekly', 'monthly']:
        r = client.get(f'/api/sales/trend?period={p}')
        assert r.status_code == 200
        assert len(r.json()['data']) > 0


def test_sales_by_category():
    r = client.get('/api/sales/by-category')
    assert r.status_code == 200
    assert len(r.json()) > 0
    assert 'category' in r.json()[0]
    assert 'revenue' in r.json()[0]


def test_top_and_bottom_products():
    r_top = client.get('/api/products/top?n=5')
    assert r_top.status_code == 200
    assert len(r_top.json()) == 5

    r_bot = client.get('/api/products/bottom?n=5')
    assert r_bot.status_code == 200
    assert len(r_bot.json()) == 5


def test_customer_endpoints():
    r_metrics = client.get('/api/customers/metrics')
    assert r_metrics.status_code == 200
    assert r_metrics.json()['total_customers'] > 0

    r_top = client.get('/api/customers/top?n=5')
    assert r_top.status_code == 200
    assert len(r_top.json()) == 5

    r_segments = client.get('/api/customers/segments')
    assert r_segments.status_code == 200

    r_rfm = client.get('/api/customers/rfm')
    assert r_rfm.status_code == 200


def test_regions_and_states():
    r_reg = client.get('/api/regions/summary')
    assert r_reg.status_code == 200
    assert len(r_reg.json()) > 0

    r_states = client.get('/api/regions/states')
    assert r_states.status_code == 200


def test_discount_analysis():
    r = client.get('/api/discount/analysis')
    assert r.status_code == 200
    assert len(r.json()) == 5 # 5 discount bands


def test_seasonality():
    r = client.get('/api/seasonality')
    assert r.status_code == 200
    assert len(r.json()['monthly']) == 12
    assert len(r.json()['by_dow']) == 7


def test_filter_options():
    r = client.get('/api/filters/options')
    assert r.status_code == 200
    assert len(r.json()['categories']) > 0
    assert len(r.json()['regions']) > 0


def test_inventory_endpoints():
    r_sum = client.get('/api/inventory/summary')
    assert r_sum.status_code == 200

    r_table = client.get('/api/inventory/table?lead_time=7')
    assert r_table.status_code == 200
    assert len(r_table.json()['products']) > 0


def test_filter_propagation():
    # Filter by specific category
    r_all = client.get('/api/kpis')
    r_cat = client.get('/api/kpis?category=Electronics')
    assert r_all.status_code == 200
    assert r_cat.status_code == 200
    assert r_cat.json()['total_revenue'] <= r_all.json()['total_revenue']
