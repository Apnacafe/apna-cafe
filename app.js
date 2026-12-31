import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const configured = SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length > 20;
const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const demoMenu = [
 {id:"d1",name:"Kulhad Chai",category:"Chai",description:"Our signature kadak chai, served desi style.",price:25,emoji:"☕",available:true},
 {id:"d2",name:"Masala Chai",category:"Chai",description:"A warming blend of chai and fragrant spices.",price:30,emoji:"🍵",available:true},
 {id:"d3",name:"Adrak Chai",category:"Chai",description:"Fresh ginger, strong tea and a little comfort.",price:30,emoji:"🫖",available:true},
 {id:"d4",name:"Cold Coffee",category:"Coffee",description:"Chilled, creamy and made for slow afternoons.",price:99,emoji:"🥤",available:true},
 {id:"d5",name:"Cappuccino",category:"Coffee",description:"Bold espresso with a soft, foamy finish.",price:119,emoji:"☕",available:true},
 {id:"d6",name:"Veg Sandwich",category:"Food",description:"Toasted bread with a fresh, crunchy filling.",price:89,emoji:"🥪",available:true},
 {id:"d7",name:"French Fries",category:"Food",description:"Golden, crisp and perfectly seasoned.",price:79,emoji:"🍟",available:true},
 {id:"d8",name:"Chocolate Brownie",category:"Desserts",description:"A rich little treat for your sweet tooth.",price:89,emoji:"🍫",available:true}
];
let menu = [...demoMenu], cart = {}, settings = {discount_percent:0};
const $ = s => document.querySelector(s);
const money = n => "₹" + Number(n||0).toFixed(0);
const escapeHtml = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function loadData(){
 if(!db) return;
 const [m,s] = await Promise.all([db.from("menu_items").select("*").order("sort_order"),db.from("cafe_settings").select("*").eq("id",1).maybeSingle()]);
 if(!m.error && m.data?.length) menu=m.data;
 if(!s.error && s.data) settings=s.data;
}
function categories(){return ["All",...new Set(menu.map(x=>x.category).filter(Boolean))]}
function renderFilters(active="All"){
 $("#category-filters").innerHTML=categories().map(c=>`<button class="filter-btn ${c===active?"active":""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
 $("#category-filters").querySelectorAll("button").forEach(b=>b.onclick=()=>{renderFilters(b.dataset.cat);renderMenu(b.dataset.cat)});
}
function renderMenu(cat="All"){
 const list=menu.filter(x=>x.available!==false && (cat==="All"||x.category===cat));
 $("#menu-grid").innerHTML=list.length?list.map(x=>`<article class="menu-card"><div class="dish-art"><span>${escapeHtml(x.emoji||"🍽️")}</span></div><div class="dish-meta"><small>${escapeHtml(x.category||"Cafe favourite")}</small><h3>${escapeHtml(x.name)}</h3><p>${escapeHtml(x.description||"Made fresh at Apna Cafe.")}</p><div class="dish-bottom"><span class="price">${money(x.price)}</span><button class="add-btn" data-add="${escapeHtml(x.id)}">+ ADD</button></div></div></article>`).join(""):`<div class="empty-state">Nothing on this shelf just yet. Check back soon.</div>`;
 $("#menu-grid").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const id=b.dataset.add;cart[id]=(cart[id]||0)+1;renderCart();openCart()});
}
function totals(){const subtotal=menu.reduce((s,x)=>s+(Number(x.price)||0)*(cart[x.id]||0),0);const discount=Math.min(subtotal,subtotal*Math.max(0,Math.min(100,Number(settings.discount_percent)||0))/100);return {subtotal,discount,total:subtotal-discount}}
function renderCart(){
 const count=Object.values(cart).reduce((a,b)=>a+b,0);$("#cart-count").textContent=count;
 const rows=menu.filter(x=>cart[x.id]).map(x=>`<div class="cart-row"><div><strong>${escapeHtml(x.name)}</strong><small>${money(x.price)} each · ${money(x.price*cart[x.id])}</small></div><div class="qty"><button data-dec="${x.id}">−</button><b>${cart[x.id]}</b><button data-inc="${x.id}">+</button></div></div>`).join("");
 $("#cart-items").innerHTML=rows||'<p class="muted">Your bag is waiting for something delicious.</p>';
 $("#cart-items").querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>changeQty(b.dataset.dec,-1));
 $("#cart-items").querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>changeQty(b.dataset.inc,1));
 const t=totals();$("#subtotal").textContent=money(t.subtotal);$("#discount-label").textContent=`Discount (${Number(settings.discount_percent)||0}%)`;$("#discount-value").textContent="−"+money(t.discount);$("#total").textContent=money(t.total);$("#checkout-total").textContent=money(t.total);
}
function changeQty(id,delta){cart[id]=(cart[id]||0)+delta;if(cart[id]<=0)delete cart[id];renderCart()}
function openCart(){$("#cart-drawer").classList.add("open");$("#cart-overlay").classList.add("open")}
function closeCart(){$("#cart-drawer").classList.remove("open");$("#cart-overlay").classList.remove("open")}
$("#cart-open").onclick=openCart;$("#cart-close").onclick=closeCart;$("#cart-overlay").onclick=closeCart;
$("#checkout-form").onsubmit=async e=>{
 e.preventDefault();const t=totals();if(!t.subtotal)return;
 const f=new FormData(e.currentTarget);const order={customer_name:f.get("customer_name"),phone:f.get("phone"),order_type:f.get("order_type"),table_no:f.get("table_no"),note:f.get("note"),items:menu.filter(x=>cart[x.id]).map(x=>({id:x.id,name:x.name,price:Number(x.price),quantity:cart[x.id]})),subtotal:t.subtotal,discount:t.discount,total:t.total,status:"New"};
 const msg=$("#checkout-message");msg.textContent="Sending your order…";
 if(!db){msg.textContent="Demo mode: connect Supabase to receive real orders. Your sample order was not sent.";return}
 const {data,error}=await db.from("orders").insert(order).select("id").single();
 if(error){msg.textContent="Could not place order. Please try again or contact the cafe.";return}
 msg.textContent=`Order received! Your order number is ${String(data.id).slice(0,8).toUpperCase()}. Please pay at the counter using the cafe QR.`;
 cart={};renderCart();e.currentTarget.reset();
};
(async()=>{await loadData();renderFilters();renderMenu();renderCart();$("#year").textContent=new Date().getFullYear();if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});})();
