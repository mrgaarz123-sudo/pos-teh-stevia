"use client";

import { useState } from "react";

export default function POSBilbul() {
  const products = [
    { id: 1, name: "Teh Stevia Original", price: 4000, color: "bg-green-100", chartColor: "bg-green-500" },
    { id: 2, name: "Teh Stevia Peach", price: 6000, color: "bg-orange-100", chartColor: "bg-orange-500" },
    { id: 3, name: "Teh Stevia Kiwi", price: 6000, color: "bg-emerald-100", chartColor: "bg-emerald-500" },
    { id: 4, name: "Teh Stevia Mangga", price: 6000, color: "bg-yellow-100", chartColor: "bg-yellow-500" },
    { id: 5, name: "Teh Stevia Leci", price: 6000, color: "bg-red-100", chartColor: "bg-red-500" },
  ];

  // State Navigasi Halaman: "pos" atau "dashboard"
  const [currentView, setCurrentView] = useState("pos");

  const [cart, setCart] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [revenue, setRevenue] = useState({
    qris: 0,
    cash: 0,
  });

  // State Baru: Menyimpan total qty produk yang terjual
  const [salesData, setSalesData] = useState({});

  const addToCart = (product) => {
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      setCart(cart.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const increaseQty = (id) => {
    setCart(cart.map((item) => item.id === id ? { ...item, qty: item.qty + 1 } : item));
  };

  const decreaseQty = (id) => {
    setCart(cart.map((item) => item.id === id ? { ...item, qty: item.qty - 1 } : item).filter((item) => item.qty > 0));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handlePayment = (method) => {
    alert(`Pembayaran Rp ${total.toLocaleString("id-ID")} menggunakan ${method} BERHASIL!`);
    
    if (method === "QRIS") {
      setRevenue((prev) => ({ ...prev, qris: prev.qris + total }));
    } else if (method === "CASH") {
      setRevenue((prev) => ({ ...prev, cash: prev.cash + total }));
    }

    // Update data penjualan untuk grafik
    setSalesData((prev) => {
      const newData = { ...prev };
      cart.forEach((item) => {
        newData[item.id] = (newData[item.id] || 0) + item.qty;
      });
      return newData;
    });

    setCart([]);
    setShowPaymentModal(false);
  };

  // --- HALAMAN DASHBOARD PENJUALAN ---
  if (currentView === "dashboard") {
    // Mencari produk dengan penjualan tertinggi untuk skala grafik
    const maxSales = Math.max(...Object.values(salesData), 1); 

    return (
      <div className="min-h-screen bg-gray-50 font-sans min-w-[1024px] p-8">
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Penjualan</h1>
            <p className="text-sm text-gray-500">Laporan performa produk Teh Stevia Bilbul</p>
          </div>
          <button 
            onClick={() => setCurrentView("pos")}
            className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
          >
            ← Kembali ke Kasir
          </button>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold text-gray-700 mb-8 border-b pb-4">Grafik Produk Terjual Hari Ini</h2>
          
          {Object.keys(salesData).length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-400">
              Belum ada data penjualan hari ini.
            </div>
          ) : (
            <div className="flex items-end gap-6 h-72 pt-4">
              {products.map((product) => {
                const qtySold = salesData[product.id] || 0;
                // Menghitung tinggi bar dalam persen (maksimal 100%)
                const heightPercentage = qtySold > 0 ? (qtySold / maxSales) * 100 : 0;

                return (
                  <div key={product.id} className="flex-1 flex flex-col justify-end items-center group">
                    <span className="text-sm font-bold text-gray-600 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {qtySold} cup
                    </span>
                    <div 
                      className={`w-full max-w-[60px] ${product.chartColor} rounded-t-lg transition-all duration-500 relative`}
                      style={{ height: `${heightPercentage}%`, minHeight: qtySold > 0 ? '20px' : '0px' }}
                    >
                      {/* Label angka tetap di dalam bar jika bar cukup tinggi */}
                      {qtySold > 0 && (
                        <span className="absolute top-2 left-0 right-0 text-center text-white text-xs font-bold drop-shadow-md">
                          {qtySold}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-center font-medium text-gray-500 mt-3 h-8 leading-tight">
                      {product.name}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- HALAMAN UTAMA POS (KASIR) ---
  return (
    <div className="flex h-screen bg-gray-50 font-sans min-w-[1024px] overflow-x-auto relative">
      
      {/* BAGIAN KIRI: Area Produk */}
      <div className="flex-1 p-5 overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h1 className="text-2xl font-bold text-green-700">
            Teh Stevia POS
          </h1>
          {/* Tombol Menuju Dashboard */}
          <button 
            onClick={() => setCurrentView("dashboard")}
            className="bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-100 transition-colors shadow-sm flex items-center gap-2"
          >
            📊 Dashboard Penjualan
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          {products.map((product) => (
            <div
              key={product.id}
              className={`${product.color} p-3 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-between h-28 hover:shadow-md transition-shadow min-w-[160px]`}
            >
              <h3 className="text-sm font-semibold text-gray-800 leading-tight">{product.name}</h3>
              <div className="flex flex-col mt-2 gap-1.5">
                <span className="text-green-700 font-bold text-sm">
                  Rp {product.price.toLocaleString("id-ID")}
                </span>
                <button
                  onClick={() => addToCart(product)}
                  className="w-full bg-green-600 text-white px-2 py-1.5 rounded-lg text-xs font-medium hover:bg-green-700 transition-colors shadow-sm"
                >
                  Tambah
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BAGIAN KANAN: Keranjang & Rekap Pendapatan */}
      <div className="w-[320px] shrink-0 bg-white border-l border-gray-200 flex flex-col shadow-lg z-10">
        
        <div className="bg-gray-800 text-white p-3">
          <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
            Rekap Hari Ini
          </h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-gray-700 p-2 rounded-lg">
              <span className="block text-gray-400 mb-0.5">QRIS</span>
              <span className="font-bold text-blue-300">
                Rp {revenue.qris.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="bg-gray-700 p-2 rounded-lg">
              <span className="block text-gray-400 mb-0.5">CASH</span>
              <span className="font-bold text-green-300">
                Rp {revenue.cash.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-600 flex justify-between text-xs">
            <span className="text-gray-300 font-medium">Total:</span>
            <span className="font-bold text-white">
              Rp {(revenue.qris + revenue.cash).toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col flex-1 overflow-hidden">
          <h2 className="text-lg font-bold text-gray-800 border-b pb-3 mb-3">
            Keranjang
          </h2>

          <div className="flex-1 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <p className="text-gray-400 text-center mt-6 text-xs">Belum ada pesanan</p>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center mb-3 border-b border-gray-100 pb-3 last:border-0">
                  <div className="flex-1 pr-2">
                    <h4 className="text-sm font-medium text-gray-800 leading-tight mb-1.5">{item.name}</h4>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                        <button onClick={() => decreaseQty(item.id)} className="px-2 py-0.5 bg-gray-50 text-gray-600 hover:bg-gray-200 font-bold text-xs transition-colors">-</button>
                        <span className="px-2 py-0.5 text-xs font-bold bg-white w-6 text-center">{item.qty}</span>
                        <button onClick={() => increaseQty(item.id)} className="px-2 py-0.5 bg-gray-50 text-gray-600 hover:bg-gray-200 font-bold text-xs transition-colors">+</button>
                      </div>
                      <span className="text-[10px] text-gray-500 font-medium">@ {item.price.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                  <span className="font-bold text-gray-800 text-sm text-right shrink-0">
                    Rp {(item.price * item.qty).toLocaleString("id-ID")}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="border-t pt-3 mt-3 shrink-0">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-bold text-gray-600">Total:</span>
              <span className="text-xl font-black text-green-700">
                Rp {total.toLocaleString("id-ID")}
              </span>
            </div>
            <button 
              disabled={cart.length === 0}
              className={`w-full font-bold text-base py-3 rounded-lg transition-colors shadow-sm active:scale-95 ${cart.length === 0 ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
              onClick={() => setShowPaymentModal(true)}
            >
              Bayar Sekarang
            </button>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-5 w-[350px] shadow-2xl animate-fade-in">
            <h2 className="text-xl font-bold text-center text-gray-800 mb-2">Pilih Pembayaran</h2>
            <p className="text-center text-gray-500 text-sm mb-5">
              Total Tagihan: <span className="font-bold text-green-700 text-lg">Rp {total.toLocaleString("id-ID")}</span>
            </p>
            
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button onClick={() => handlePayment("QRIS")} className="flex flex-col items-center justify-center p-3 border-2 border-blue-500 rounded-lg hover:bg-blue-50 transition-colors">
                <span className="text-blue-600 font-black text-lg mb-1">QRIS</span>
                <span className="text-xs text-gray-500">Scan Barcode</span>
              </button>
              
              <button onClick={() => handlePayment("CASH")} className="flex flex-col items-center justify-center p-3 border-2 border-green-500 rounded-lg hover:bg-green-50 transition-colors">
                <span className="text-green-600 font-black text-lg mb-1">CASH</span>
                <span className="text-xs text-gray-500">Uang Tunai</span>
              </button>
            </div>

            <button onClick={() => setShowPaymentModal(false)} className="w-full py-2.5 text-sm text-gray-500 font-semibold hover:bg-gray-100 rounded-lg transition-colors">
              Batal
            </button>
          </div>
        </div>
      )}

    </div>
  );
}