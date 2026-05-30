import { useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const PAYMENT_METHODS = ["", "Cash", "MoMo", "Bank Transfer", "Credit Card"];

export default function Report() {
  const [filters, setFilters] = useState({ from: "", to: "", paymentMethod: "" });
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    setLoading(true);
    const params = {};
    if (filters.from) params.from = filters.from;
    if (filters.to) params.to = filters.to;
    if (filters.paymentMethod) params.paymentMethod = filters.paymentMethod;
    const res = await axios.get("http://localhost:5000/api/reports/sales", { params });
    setRows(res.data.rows);
    setTotal(res.data.total);
    setSearched(true);
    setLoading(false);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("SRMS - Sales Report", 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
    if (filters.from || filters.to)
      doc.text(`Period: ${filters.from || "—"} to ${filters.to || "—"}`, 14, 28);
    if (filters.paymentMethod)
      doc.text(`Payment Method: ${filters.paymentMethod}`, 14, 34);

    autoTable(doc, {
      startY: 40,
      head: [["Invoice#", "Date", "Customer", "Product", "Payment", "Amount (RWF)"]],
      body: rows.map((r) => [
        r.invoiceNumber,
        r.salesDate?.slice(0, 10),
        r.customerName,
        r.productName,
        r.paymentMethod,
        Number(r.totalAmountPaid).toLocaleString(),
      ]),
      foot: [["", "", "", "", "TOTAL", Number(total).toLocaleString()]],
      styles: { fontSize: 9 },
      headStyles: { fillColor: [79, 70, 229] },
      footStyles: { fillColor: [243, 244, 246], textColor: [0, 0, 0], fontStyle: "bold" },
    });

    doc.save("sales-report.pdf");
  };

  const printReport = () => window.print();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">📋 Sales Report</h1>

      {/* Filters */}
      <form onSubmit={search} className="bg-white rounded-xl shadow p-5 mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-gray-600 font-medium">From Date</label>
          <input type="date" value={filters.from}
            onChange={(e) => setFilters({ ...filters, from: e.target.value })}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-gray-600 font-medium">To Date</label>
          <input type="date" value={filters.to}
            onChange={(e) => setFilters({ ...filters, to: e.target.value })}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-gray-600 font-medium">Payment Method</label>
          <select value={filters.paymentMethod}
            onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m || "All Methods"}</option>)}
          </select>
        </div>
        <button type="submit"
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 font-medium">
          {loading ? "Searching..." : "🔍 Search"}
        </button>
        {searched && (
          <>
            <button type="button" onClick={exportPDF}
              className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 font-medium">
              📄 Export PDF
            </button>
            <button type="button" onClick={printReport}
              className="bg-gray-700 text-white px-5 py-2 rounded-lg hover:bg-gray-800 font-medium">
              🖨️ Print
            </button>
          </>
        )}
      </form>

      {/* Results Table */}
      {searched && (
        <>
          <div className="overflow-x-auto rounded-xl shadow print:shadow-none" id="print-area">
            <table className="w-full text-sm bg-white">
              <thead className="bg-indigo-600 text-white">
                <tr>
                  {["Invoice#", "Date", "Customer", "Product", "Payment Method", "Amount (RWF)"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-gray-400">No records found</td></tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.invoiceNumber} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">{r.invoiceNumber}</td>
                      <td className="px-4 py-3">{r.salesDate?.slice(0, 10)}</td>
                      <td className="px-4 py-3">{r.customerName}</td>
                      <td className="px-4 py-3">{r.productName}</td>
                      <td className="px-4 py-3">{r.paymentMethod}</td>
                      <td className="px-4 py-3 font-medium">{Number(r.totalAmountPaid).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
              {rows.length > 0 && (
                <tfoot>
                  <tr className="bg-gray-100 font-bold">
                    <td colSpan={5} className="px-4 py-3 text-right">TOTAL</td>
                    <td className="px-4 py-3 text-green-700">{Number(total).toLocaleString()} RWF</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          <p className="text-sm text-gray-500 mt-2">{rows.length} record(s) found</p>
        </>
      )}
    </div>
  );
}
