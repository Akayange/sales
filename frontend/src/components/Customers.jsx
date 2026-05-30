import { useEffect, useState } from "react";
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from "../api";
import Modal from "./Modal";

const empty = { firstName: "", lastName: "", telephone: "", address: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const load = () => getCustomers().then((r) => setCustomers(r.data));
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (c) => { setForm(c); setEditing(c.customerNumber); setShowModal(true); };
  const close = () => setShowModal(false);

  const save = async (e) => {
    e.preventDefault();
    if (editing) await updateCustomer(editing, form);
    else await createCustomer(form);
    load(); close();
  };

  const remove = async (id) => { if (confirm("Delete?")) { await deleteCustomer(id); load(); } };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
        <button onClick={openAdd} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">+ Add Customer</button>
      </div>

      <div className="overflow-x-auto rounded-xl shadow">
        <table className="w-full text-sm bg-white">
          <thead className="bg-blue-600 text-white">
            <tr>{["#", "First Name", "Last Name", "Telephone", "Address", "Actions"].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr>
          </thead>
          <tbody>
            {customers.map((c, i) => (
              <tr key={c.customerNumber} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{i + 1}</td>
                <td className="px-4 py-3">{c.firstName}</td>
                <td className="px-4 py-3">{c.lastName}</td>
                <td className="px-4 py-3">{c.telephone}</td>
                <td className="px-4 py-3">{c.address}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => openEdit(c)} className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500">Edit</button>
                  <button onClick={() => remove(c.customerNumber)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && <tr><td colSpan={6} className="text-center py-6 text-gray-400">No customers found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title={editing ? "Edit Customer" : "Add Customer"} onClose={close}>
          <form onSubmit={save} className="flex flex-col gap-3">
            {["firstName", "lastName", "telephone", "address"].map((f) => (
              <input key={f} required={f === "firstName" || f === "lastName"} placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" />
            ))}
            <button type="submit" className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">{editing ? "Update" : "Save"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
