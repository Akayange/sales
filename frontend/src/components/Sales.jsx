import { useEffect, useState } from "react";
import { getSales, createSale, updateSale, deleteSale, getCustomers, getProducts } from "../api";
import Modal from "./Modal";

const empty = { salesDate: "", paymentMethod: "Cash", totalAmountPaid: "", customerNumber: "", productCode: "" };

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const load = () => {
    getSales().then((r) => setSales(r.data));
    getCustomers().then((r) => setCustomers(r.data));
    getProducts().then((r) => setProducts(r.data));
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (s) => {
    setForm({
      salesDate: s.salesDate?.slice(0, 10),
      paymentMethod: s.paymentMethod,
      totalAmountPaid: s.totalAmountPaid,
      customerNumber: s.customerNumber,
      productCode: s.productCode,
    });
    setEditing(s.invoiceNumber);
    setShowModal(true);
  };
  const close = () => setShowModal(false);

  const save = async (e) => {
    e.preventDefault();
    if (editing) await updateSale(editing, form);
    else await createSale(form);
    load(); close();
  };

  const remove = async (id) => { if (confirm("Delete?")) { await deleteSale(id); load(); } };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Sales</h1>
        <button onClick={openAdd} className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">+ Add Sale</button>
      </div>

      <div className="overflow-x-auto rounded-xl shadow">
        <table className="w-full text-sm bg-white">
          <thead className="bg-purple-600 text-white">
            <tr>{["Invoice#", "Date", "Customer", "Product", "Payment", "Total (RWF)", "Actions"].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s.invoiceNumber} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{s.invoiceNumber}</td>
                <td className="px-4 py-3">{s.salesDate?.slice(0, 10)}</td>
                <td className="px-4 py-3">{s.customerName}</td>
                <td className="px-4 py-3">{s.productName}</td>
                <td className="px-4 py-3">{s.paymentMethod}</td>
                <td className="px-4 py-3">{Number(s.totalAmountPaid).toLocaleString()}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => openEdit(s)} className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500">Edit</button>
                  <button onClick={() => remove(s.invoiceNumber)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                </td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan={7} className="text-center py-6 text-gray-400">No sales found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title={editing ? "Edit Sale" : "Add Sale"} onClose={close}>
          <form onSubmit={save} className="flex flex-col gap-3">
            <input required type="date" value={form.salesDate}
              onChange={(e) => setForm({ ...form, salesDate: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
            <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400">
              {["Cash", "MoMo", "Bank Transfer", "Credit Card"].map(m => <option key={m}>{m}</option>)}
            </select>
            <input required type="number" step="0.01" placeholder="Total Amount Paid" value={form.totalAmountPaid}
              onChange={(e) => setForm({ ...form, totalAmountPaid: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
            <select required value={form.customerNumber} onChange={(e) => setForm({ ...form, customerNumber: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400">
              <option value="">-- Select Customer --</option>
              {customers.map(c => <option key={c.customerNumber} value={c.customerNumber}>{c.firstName} {c.lastName}</option>)}
            </select>
            <select required value={form.productCode} onChange={(e) => setForm({ ...form, productCode: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400">
              <option value="">-- Select Product --</option>
              {products.map(p => <option key={p.productCode} value={p.productCode}>{p.productName}</option>)}
            </select>
            <button type="submit" className="bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700">{editing ? "Update" : "Save"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
