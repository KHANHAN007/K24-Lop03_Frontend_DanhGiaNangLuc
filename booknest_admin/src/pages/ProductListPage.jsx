import { Link } from 'react-router-dom';
import sampleProducts from '../data/sample.js';
import ProductTable from '../components/ProductTable.jsx';

const newestFirst = [...sampleProducts].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt),
);

export default function ProductListPage() {
    return (
        <>
            <div className="page-heading">
                <h1>Sản phẩm</h1>
                <Link className="button button-primary" to="/products" data-testid="add-button">Thêm sản phẩm</Link>
            </div>
            <ProductTable products={newestFirst} />
        </>
    );
}