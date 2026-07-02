const defaults=[
 {id:1,name:"Larisa Tote",price:185000,stock:12,category:["Tas Harian","Tas Belanja","Best Seller"],image:"../assets/tas-larisa.png",badge:"BEST SELLER",desc:"Tas jali berukuran lega dengan struktur kokoh."},
 {id:2,name:"Nara Mini",price:145000,stock:8,category:["Tas Fashion","Best Seller"],image:"../assets/tas-nara.png",badge:"FAVORIT",desc:"Tas tangan mungil dengan anyaman rapi."},
 {id:3,name:"Senja Shoulder",price:165000,stock:5,category:["Tas Harian","Tas Fashion"],image:"../assets/tas-senja.png",badge:"STOK TERBATAS",desc:"Siluet bahu yang rileks dalam warna terakota."}
];
if(!localStorage.getItem("yaya_products"))localStorage.setItem("yaya_products",JSON.stringify(defaults));
let products=JSON.parse(localStorage.getItem("yaya_products")),$=s=>document.querySelector(s),money=n=>"Rp "+Number(n).toLocaleString("id-ID");
const isLocal=["localhost","127.0.0.1"].includes(location.hostname);
const credentials=()=>sessionStorage.getItem("yaya_owner_auth")||"";
const authHeaders=()=>({"Authorization":"Basic "+credentials(),"Content-Type":"application/json"});

function dashboard(){
 $("#loginScreen").style.display="none";
 $("#dashboard").classList.add("show");
 loadProducts();
}
if(sessionStorage.getItem("yaya_owner_auth"))dashboard();

$("#loginForm").onsubmit=async e=>{
 e.preventDefault();
 const [email,pass]=e.target.querySelectorAll("input");
 const encoded=btoa(unescape(encodeURIComponent(email.value+":"+pass.value)));
 if(isLocal){
  if(email.value!=="owner@yayashop.id"||pass.value!=="yayashop123")return alert("Email atau password tidak sesuai.");
  sessionStorage.setItem("yaya_owner_auth",encoded);dashboard();return;
 }
 try{
  const response=await fetch("/api/products",{method:"POST",headers:{"Authorization":"Basic "+encoded,"Content-Type":"application/json"},body:JSON.stringify({action:"login"})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error);
  sessionStorage.setItem("yaya_owner_auth",encoded);dashboard();
 }catch(error){alert(error.message||"Login gagal.")}
};
$("#logout").onclick=()=>{sessionStorage.removeItem("yaya_owner_auth");location.reload()};

async function loadProducts(){
 if(isLocal){render();return}
 try{
  const response=await fetch("/api/products");
  const data=await response.json();
  if(!response.ok)throw new Error(data.error);
  products=data.products||[];
  render();
 }catch(error){alert(error.message||"Produk gagal dimuat.")}
}
function render(){
 const q=$("#adminSearch").value.toLowerCase();
 $("#statProducts").textContent=products.length;
 $("#statLow").textContent=products.filter(p=>p.stock<=5).length;
 $("#productRows").innerHTML=products.filter(p=>p.name.toLowerCase().includes(q)).map(p=>`<tr><td><img src="${p.image}" alt="">${p.name}</td><td>${p.category[0]}</td><td>${money(p.price)}</td><td>${p.stock}</td><td><span class="status ${p.stock<=5?"low":""}">${p.stock<=5?"Hampir habis":"Aktif"}</span></td><td class="row-actions"><button onclick="editProduct('${p.id}')">Edit</button><button onclick="deleteProduct('${p.id}')">Hapus</button></td></tr>`).join("");
}
function saveLocal(){localStorage.setItem("yaya_products",JSON.stringify(products));render()}
function openForm(p){
 $("#formModal").classList.add("show");$("#formTitle").textContent=p?"Edit Produk":"Tambah Produk";
 const f=$("#productForm");f.reset();f.id.value=p?.id||"";f.name.value=p?.name||"";f.price.value=p?.price||"";f.stock.value=p?.stock||"";f.category.value=p?.category?.[0]||"Tas Harian";f.desc.value=p?.desc||"";
 f.photo.required=!p;
}
$("#addBtn").onclick=$("#sideAdd").onclick=()=>openForm();
$("#formClose").onclick=()=>$("#formModal").classList.remove("show");
$("#adminSearch").oninput=render;
window.editProduct=id=>openForm(products.find(p=>String(p.id)===String(id)));
window.deleteProduct=async id=>{
 if(!confirm("Hapus produk ini dari katalog?"))return;
 if(isLocal){products=products.filter(p=>String(p.id)!==String(id));saveLocal();return}
 try{
  const response=await fetch("/api/products",{method:"DELETE",headers:authHeaders(),body:JSON.stringify({public_id:id})});
  const data=await response.json();if(!response.ok)throw new Error(data.error);await loadProducts();
 }catch(error){alert(error.message||"Produk gagal dihapus.")}
};
$("#productForm").onsubmit=async e=>{
 e.preventDefault();
 const f=e.target,old=products.find(p=>String(p.id)===String(f.id.value)),file=f.photo.files[0];
 const product={name:f.name.value,price:Number(f.price.value),stock:Number(f.stock.value),category:[f.category.value],badge:old?.badge||"",desc:f.desc.value};
 if(isLocal){
  const finish=image=>{const data={...product,id:old?.id||Date.now(),image:image||old?.image||"../assets/tas-larisa.png"};old?products=products.map(p=>p.id===old.id?data:p):products.unshift(data);saveLocal();$("#formModal").classList.remove("show")};
  if(file){const r=new FileReader;r.onload=()=>finish(r.result);r.readAsDataURL(file)}else finish();
  return;
 }
 try{
  if(file){
   const signedResponse=await fetch("/api/sign-upload",{method:"POST",headers:authHeaders(),body:JSON.stringify({product})});
   const signed=await signedResponse.json();if(!signedResponse.ok)throw new Error(signed.error);
   const upload=new FormData();upload.append("file",file);upload.append("api_key",signed.apiKey);upload.append("timestamp",signed.timestamp);upload.append("folder",signed.folder);upload.append("context",signed.context);upload.append("signature",signed.signature);
   const uploadedResponse=await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,{method:"POST",body:upload});
   const uploaded=await uploadedResponse.json();if(!uploadedResponse.ok)throw new Error(uploaded.error?.message||"Upload foto gagal.");
   if(old?.public_id)await fetch("/api/products",{method:"DELETE",headers:authHeaders(),body:JSON.stringify({public_id:old.public_id})});
  }else if(old){
   const response=await fetch("/api/products",{method:"POST",headers:authHeaders(),body:JSON.stringify({public_id:old.public_id,product})});
   const data=await response.json();if(!response.ok)throw new Error(data.error);
  }
  $("#formModal").classList.remove("show");await loadProducts();
 }catch(error){alert(error.message||"Produk gagal disimpan.")}
};
render();
