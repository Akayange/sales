import { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api";
import Modal from "./Modal";

const empty = { productName: "", quantitySold: "", unitPrice: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const load = () => getProducts().then((r) => setProducts(r.data));
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (p) => { setForm(p); setEditing(p.productCode); setShowModal(true); };
  const close = () => setShowModal(false);

  const save = async (e) => {
    e.preventDefault();
    if (editing) await updateProduct(editing, form);
    else await createProduct(form);
    load(); close();
  };

  const remove = async (id) => { if (confirm("Delete?")) { await deleteProduct(id); load(); } };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <button onClick={openAdd} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">+ Add Product</button>
      </div>

      <div className="overflow-x-auto rounded-xl shadow">
        <table className="w-full text-sm bg-white">
          <thead className="bg-green-600 text-white">
            <tr>{["#", "Product Name", "Qty Sold", "Unit Price (RWF)", "Actions"].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.productCode} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{i + 1}</td>
                <td className="px-4 py-3">{p.productName}</td>
                <td className="px-4 py-3">{p.quantitySold}</td>
                <td className="px-4 py-3">{Number(p.unitPrice).toLocaleString()}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => openEdit(p)} className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500">Edit</button>
                  <button onClick={() => remove(p.productCode)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td colSpan={5} className="text-center py-6 text-gray-400">No products found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title={editing ? "Edit Product" : "Add Product"} onClose={close}>
          <form onSubmit={save} className="flex flex-col gap-3">
            <input required placeholder="Product Name" value={form.productName}
              onChange={(e) => setForm({ ...form, productName: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400" />
            <input required type="number" placeholder="Quantity Sold" value={form.quantitySold}
              onChange={(e) => setForm({ ...form, quantitySold: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400" />
            <input required type="number" step="0.01" placeholder="Unit Price" value={form.unitPrice}
              onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400" />
            <button type="submit" className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700">{editing ? "Update" : "Save"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
