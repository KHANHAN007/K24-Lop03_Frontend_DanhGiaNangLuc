import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retryKey, setRetryKey] = useState(0);
    const [selected, setSelected] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const showToast = useToast();

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        api.get('/products', { params: { page: 1, limit: 8 }, signal: controller.signal })
            .then((response) => {
                if (!controller.signal.aborted) setProducts(response.data.data);
            })
            .catch((err) => {
                if (!controller.signal.aborted) setError(err.response?.data?.message || err.message);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [retryKey]);

    async function confirmDelete() {
        if (!selected || deleting) return;
        setDeleting(true);
        try {
            await api.delete(`/products/${selected.id}`);
            setSelected(null);
            setRetryKey((value) => value + 1);
            showToast('Đã xoá sản phẩm');
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <>
            <div className="page-heading">
                <h1>Sản phẩm</h1>
                <Link className="button button-primary" to="/products/new" data-testid="add-button">Thêm sản phẩm</Link>
            </div>
            {loading ? <p data-testid="loading">Đang tải sản phẩm...</p> : error ? (
                <div className="error-message" role="alert" data-testid="error-message">
                    <p>{error}</p>
                    <button type="button" className="button button-primary" onClick={() => setRetryKey((value) => value + 1)} data-testid="retry-button">Thử lại</button>
                </div>
            ) : products.length === 0 ? <p data-testid="empty-state">Không có sản phẩm</p> : (
                <ProductTable products={products} onDelete={setSelected} />
            )}
            <ConfirmDialog product={selected} busy={deleting} onCancel={() => setSelected(null)} onConfirm={confirmDelete} />
        </>
    );
}