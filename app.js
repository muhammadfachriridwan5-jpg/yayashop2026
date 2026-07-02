const defaults=[
 {id:1,name:"Larisa Tote",price:185000,stock:12,category:["Tas Harian","Tas Belanja","Best Seller"],image:"assets/tas-larisa.png",badge:"BEST SELLER",desc:"Tas jali berukuran lega dengan struktur kokoh. Larisa cocok menemani belanja, bekerja, sampai piknik santai di akhir pekan."},
 {id:2,name:"Nara Mini",price:145000,stock:8,category:["Tas Fashion","Best Seller"],image:"assets/tas-nara.png",badge:"FAVORIT",desc:"Tas tangan mungil dengan anyaman rapi dan warna ivory yang lembut. Manis untuk acara santai, hadiah, atau teman jalan sore."},
 {id:3,name:"Senja Shoulder",price:165000,stock:5,category:["Tas Harian","Tas Fashion"],image:"assets/tas-senja.png",badge:"STOK TERBATAS",desc:"Siluet bahu yang rileks dalam warna terakota hangat. Ringan, lentur, dan cukup lapang untuk kebutuhan harianmu."},
 {id:4,name:"Bumi Market Bag",price:175000,stock:10,category:["Tas Belanja"],image:"assets/tas-larisa.png",badge:"BARU",desc:"Market bag kuat dengan tampilan natural. Alternatif cantik dan tahan lama untuk membawa kebutuhan sehari-hari."},
 {id:5,name:"Kirana Ivory",price:155000,stock:7,category:["Tas Fashion"],image:"assets/tas-nara.png",badge:"",desc:"Kirana tampil bersih dan klasik. Anyaman geometrisnya memberi sentuhan elegan pada pakaian kasual."},
 {id:6,name:"Sora Terracotta",price:169000,stock:3,category:["Tas Harian","Best Seller"],image:"assets/tas-senja.png",badge:"HAMPIR HABIS",desc:"Tas bahu berkarakter dengan warna hangat. Dibuat ringan tanpa mengurangi daya tahannya untuk penggunaan rutin."}
];
if(!localStorage.getItem("yaya_products")) localStorage.setItem("yaya_products",JSON.stringify(defaults));
let products=JSON.parse(localStorage.getItem("yaya_products")),cart=JSON.parse(localStorage.getItem("yaya_cart")||"[]"),activeFilter="Semua";
const money=n=>"Rp "+Number(n).toLocaleString("id-ID");
const $=s=>document.querySelector(s), grid=$("#productGrid");
function renderProducts(){
 const q=$("#searchInput").value.toLowerCase();
 const shown=products.filter(p=>(activeFilter==="Semua"||p.category.includes(activeFilter))&&p.name.toLowerCase().includes(q));
 grid.innerHTML=shown.map(p=>`<article class="product-card">
  <div class="product-img"><img src="${p.image}" alt="${p.name}">${p.badge?`<span class="badge">${p.badge}</span>`:""}<button class="quick" onclick="addCart(${p.id})" aria-label="Tambah ${p.name}">＋</button></div>
  <div class="product-info"><div class="product-top"><h3>${p.name}</h3><span class="price">${money(p.price)}</span></div>
  <div class="product-meta"><span class="${p.stock<=5?"stock-low":""}">${p.stock<=5?"Tersisa "+p.stock:"Stok tersedia"}</span><button class="text-link" onclick="openDetail(${p.id})">Lihat Detail ↗</button></div></div></article>`).join("")||"<p>Produk tidak ditemukan.</p>";
}
function saveCart(){localStorage.setItem("yaya_cart",JSON.stringify(cart));renderCart()}
window.addCart=(id,qty=1)=>{const row=cart.find(x=>x.id===id);row?row.qty+=qty:cart.push({id,qty});saveCart();toast()};
function renderCart(){
 $("#cartCount").textContent=cart.reduce((a,b)=>a+b.qty,0);
 const data=cart.map(x=>({...products.find(p=>p.id===x.id),qty:x.qty})).filter(x=>x.id);
 $("#cartItems").innerHTML=data.length?data.map(x=>`<div class="cart-item"><img src="${x.image}" alt=""><div><h4>${x.name}</h4><p>${x.qty} × ${money(x.price)}</p></div><button onclick="removeCart(${x.id})">×</button></div>`).join(""):`<div class="empty"><span class="bag-icon"></span><p>Keranjangmu masih kosong.</p></div>`;
 const total=data.reduce((a,b)=>a+b.price*b.qty,0);$("#cartTotal").textContent=$("#checkoutTotal").textContent=money(total);$("#cartFoot").style.display=data.length?"block":"none";
}
window.removeCart=id=>{cart=cart.filter(x=>x.id!==id);saveCart()};
window.openDetail=id=>{
 const p=products.find(x=>x.id===id);let qty=1;
 $("#detailContent").innerHTML=`<div class="detail-image"><img src="${p.image}" alt="${p.name}"></div><div class="detail-copy"><span class="eyebrow">${p.category[0].toUpperCase()}</span><h2>${p.name}</h2><div class="detail-price">${money(p.price)}</div><p class="detail-desc">${p.desc}</p><div class="detail-tags"><span>Handmade</span><span>Ringan & Kuat</span><span>Stok ${p.stock}</span></div><div class="quantity"><b>Jumlah</b><div class="stepper"><button id="minus">−</button><span id="qty">1</span><button id="plus">＋</button></div></div><div class="detail-actions"><button class="btn btn-dark" id="addDetail">Tambah ke Keranjang</button><a class="btn btn-whatsapp" target="_blank" href="https://wa.me/6285232608357?text=${encodeURIComponent("Halo Yaya Shop, saya tertarik dengan "+p.name)}">Order via WhatsApp ↗</a></div></div>`;
 showModal("productModal");$("#minus").onclick=()=>{$("#qty").textContent=qty=Math.max(1,qty-1)};$("#plus").onclick=()=>{$("#qty").textContent=qty=Math.min(p.stock,qty+1)};$("#addDetail").onclick=()=>{addCart(id,qty);closeModal("productModal")};
};
function showModal(id){$("#backdrop").classList.add("show");$("#"+id).classList.add("show");document.body.style.overflow="hidden"}
function closeModal(id){$("#"+id).classList.remove("show");if(!document.querySelector(".modal.show")&&!$("#cartDrawer").classList.contains("show")){$("#backdrop").classList.remove("show");document.body.style.overflow=""}}
function toast(){const t=$("#toast");t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
$("#filters").onclick=e=>{if(e.target.dataset.filter){document.querySelectorAll(".filters button").forEach(b=>b.classList.remove("active"));e.target.classList.add("active");activeFilter=e.target.dataset.filter;renderProducts()}};
$("#searchInput").oninput=renderProducts;
$("#cartBtn").onclick=()=>{$("#cartDrawer").classList.add("show");$("#backdrop").classList.add("show");document.body.style.overflow="hidden"};
$("#closeCart").onclick=()=>{$("#cartDrawer").classList.remove("show");closeModal("cartDrawer")};
$("#backdrop").onclick=()=>{$("#cartDrawer").classList.remove("show");document.querySelectorAll(".modal.show").forEach(m=>m.classList.remove("show"));$("#backdrop").classList.remove("show");document.body.style.overflow=""};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal(b.dataset.close));
$("#checkoutBtn").onclick=()=>{$("#cartDrawer").classList.remove("show");showModal("checkoutModal")};
$("#checkoutForm").onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.target),bank=document.querySelector('input[name="bank"]:checked').value;
 const list=cart.map(x=>{const p=products.find(y=>y.id===x.id);return `${p.name} (${x.qty}x)`}).join(", ");
 const total=cart.reduce((a,x)=>a+products.find(p=>p.id===x.id).price*x.qty,0);
 const text=`Halo Yaya Shop, saya sudah melakukan transfer untuk pesanan berikut:\n\nNama: ${f.get("name")}\nProduk: ${list}\nJumlah: ${cart.reduce((a,x)=>a+x.qty,0)}\nTotal Transfer: ${money(total)}\nBank Tujuan: ${bank}\nAlamat Pengiriman: ${f.get("address")}\nCatatan: ${f.get("note")||"-"}\n\nSaya akan kirim bukti transfer setelah pesan ini.`;
 window.open("https://wa.me/6285232608357?text="+encodeURIComponent(text),"_blank");
};
$("#menuBtn").onclick=()=>$("#navLinks").classList.toggle("show");
document.querySelectorAll(".nav-links a").forEach(a=>a.onclick=()=>$("#navLinks").classList.remove("show"));
let ownerTaps=0,ownerTapTimer;
$("#ownerSecret").onclick=()=>{
 clearTimeout(ownerTapTimer);ownerTaps++;
 if(ownerTaps>=5){location.href="/owner-yaya";return}
 ownerTapTimer=setTimeout(()=>ownerTaps=0,1800);
};
window.addEventListener("storage",()=>{products=JSON.parse(localStorage.getItem("yaya_products")||"[]");renderProducts()});
async function loadCloudProducts(){
 try{
  const response=await fetch("/api/products");
  if(!response.ok)return;
  const data=await response.json();
  if(data.products?.length){products=data.products;renderProducts();renderCart()}
 }catch{}
}
renderProducts();renderCart();loadCloudProducts();
