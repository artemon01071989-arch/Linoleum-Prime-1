const PHONE1='+380990079557', PHONE2='+380637857525';
const SUPABASE_URL='https://qkdwsvceywdqjtjzucao.supabase.co';
const SUPABASE_KEY='sb_publishable_DhXPoYUGByq3MNfMOSV-5Q_KGPnWmI1';
const OWNER_EMAIL='artemon01071989@gmail.com';
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
let isAdmin=false,adminPassword='';
const ADMIN_FUNCTION=SUPABASE_URL+'/functions/v1/prime-admin';
async function adminCall(action,extra={}){const response=await fetch(ADMIN_FUNCTION,{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_KEY},body:JSON.stringify({action,password:adminPassword,...extra})});let data={};try{data=await response.json()}catch{}if(!response.ok||!data.ok)throw new Error(data.error||'Помилка адміністративного доступу.');return data}
const seed=[
 {id:1,name:'Дуб класичний',brand:'Tarkett',width:'3 м',price:250,description:'Класичний деревний малюнок для затишного інтер’єру.',photo:'',kind:'wood'},
 {id:2,name:'Сосна натуральна',brand:'Лінопласт',width:'2,5 м',price:220,description:'Світлий натуральний відтінок.',photo:'',kind:'pine'},
 {id:3,name:'Мармур світлий',brand:'Алекс',width:'4 м',price:280,description:'Світлий мармуровий дизайн.',photo:'',kind:'marble'},
 {id:4,name:'Дуб преміум',brand:'Tarkett',width:'3,5 м',price:310,description:'Виразна текстура дерева та практичне покриття.',photo:'',kind:'oak'}
];
let products=[];
let page='home',filter='Усі',query='';const app=document.getElementById('app');
function mapProduct(p){return {id:p.id,name:p.name,brand:p.brand,width:p.width||'',price:Number(p.price),description:p.description||'',photo:p.photo_url||'',kind:'wood'}}
async function loadProducts(){try{const {data,error}=await db.from('products').select('*').order('created_at',{ascending:false});if(error)throw error;products=(data||[]).map(mapProduct);catalogIfVisible()}catch(e){console.error('Supabase load:',e);app.innerHTML='<p class="hint">Не вдалося завантажити каталог. Перевірте підключення до інтернету.</p>'}}
function catalogIfVisible(){if(page==='catalog'||page==='home')render()}
async function saveCloudProduct(item,photoData=null){await adminCall('save',{item,photoData});await loadProducts()}
async function removeCloudProduct(id){await adminCall('delete',{id});await loadProducts()}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function photo(p){if(p.photo)return `<div class="product-photo"><img src="${p.photo}" alt="${esc(p.name)}"></div>`;let bg=p.kind==='marble'?'linear-gradient(135deg,#e5e0d4,#a6a39a 30%,#f0eee8 52%,#99958d)':p.kind==='pine'?'repeating-linear-gradient(95deg,#d5b37b,#e8d2a4 9px,#b58e5b 13px,#ead5a9 23px)': 'repeating-linear-gradient(92deg,#9a7047,#d0a875 12px,#765337 17px,#bd9465 31px)';return `<div class="product-photo" style="background:${bg}"><span class="texture">LP</span></div>`}
function setPage(p){page=p;document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===p));render()}
document.querySelectorAll('.nav button').forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.page)));
function render(){if(page==='home')home();if(page==='catalog')catalog();if(page==='calc')calculator();if(page==='telegram')telegramPage()}
const TELEGRAM_GROUP='https://t.me/linoleum_prime_ua';
const TELEGRAM_BOT='https://t.me/PrimeFloorAiBot?start=linoleum_prime_app';
function telegramPage(){app.innerHTML=`<h2>Linoleum Prime у Telegram</h2><section class="panel"><div class="calc-intro"><span class="calc-mark">LP</span><div><b>НАША СПІЛЬНОТА</b><small>Новинки, пропозиції та консультації</small></div></div><p>Приєднуйтесь до групи Linoleum Prime або відкрийте бота, щоб переглянути товари й скористатися калькулятором.</p><a class="btn primary tg-link" href="${TELEGRAM_GROUP}" target="_blank" rel="noopener">✈ ВІДКРИТИ ГРУПУ</a><a class="btn tg-link" href="${TELEGRAM_BOT}" target="_blank" rel="noopener">🤖 ЗАПУСТИТИ БОТА</a><p class="hint">У Telegram-боті доступні каталог і розрахунок вартості лінолеуму за шириною рулону, довжиною та ціною.</p></section>`;}

function home(){app.innerHTML=`<section class="hero"><div class="eyebrow">ПІДЛОГА, ЯКА СТВОРЮЄ ЗАТИШОК</div><h1>LINОLEUM PRIME</h1><p>Лінолеум від виробників Алекс, Лінопласт та Tarkett. Допоможемо підібрати покриття для вашого дому.</p><button class="btn primary" id="goCatalog">ПЕРЕЙТИ ДО КАТАЛОГУ</button></section><h2>Наші переваги</h2><div class="featuregrid"><div class="feature"><b>✓ Вибір</b>Різні дизайни та ширина рулонів</div><div class="feature"><b>✓ Розрахунок</b>Площа та орієнтовна вартість</div><div class="feature"><b>✓ Замовлення</b>Зручний зв’язок через Viber</div><div class="feature"><b>✓ Підтримка</b>Консультація телефоном</div></div><h2>Зв’язатися з нами</h2><button class="btn" onclick="callPhone('${PHONE1}')">☎ ${PHONE1}</button><button class="btn" onclick="callPhone('${PHONE2}')">☎ ${PHONE2}</button>`;document.getElementById('goCatalog').onclick=()=>setPage('catalog')}
function catalog(){let arr=products.filter(p=>(filter==='Усі'||p.brand===filter)&&(`${p.name} ${p.brand} ${p.description}`.toLowerCase().includes(query.toLowerCase())));app.innerHTML=`<h2>Каталог лінолеуму</h2><input class="search" id="search" placeholder="Пошук товару..." value="${esc(query)}"><div class="filters">${['Усі','Алекс','Лінопласт','Tarkett'].map(b=>`<button class="${filter===b?'active':''}" data-filter="${b}">${b}</button>`).join('')}</div><div class="cataloggrid">${arr.length?arr.map(card).join(''):'<div class="empty">Товарів не знайдено</div>'}</div>`;document.getElementById('search').addEventListener('input',e=>{query=e.target.value;catalog()});document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;catalog()});document.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>orderForm(b.dataset.order))}
function card(p){return `<article class="product">${photo(p)}<h3>${esc(p.name)}</h3><div class="muted">Виробник: ${esc(p.brand)} · Ширина: ${esc(p.width||'—')}</div><p class="desc">${esc(p.description||'')}</p><div class="price">${Number(p.price).toLocaleString('uk-UA')} грн / м²</div><button class="btn primary" data-order="${p.id}">ЗАМОВИТИ ЦЕЙ ТОВАР</button></article>`}
function calculator(){
 app.innerHTML=`<h2>Калькулятор лінолеуму</h2>
 <section class="calc-shell">
  <div class="calc-intro"><span class="calc-mark">LP</span><div><b>РОЗРАХУНОК ВАРТОСТІ</b><small>Швидко порахуйте площу та ціну покриття</small></div></div>
  <div class="calc-fields">
   <div class="calc-field"><label for="cw">Ширина приміщення</label><div class="calc-input-wrap"><input id="cw" inputmode="decimal" autocomplete="off" placeholder="0,00"><span>м</span></div></div>
   <div class="calc-field"><label for="cl">Довжина приміщення</label><div class="calc-input-wrap"><input id="cl" inputmode="decimal" autocomplete="off" placeholder="0,00"><span>м</span></div></div>
   <div class="calc-field calc-price-field"><label for="cp">Ціна за 1 м²</label><div class="calc-input-wrap"><input id="cp" inputmode="decimal" autocomplete="off" placeholder="0,00"><span>грн</span></div></div>
  </div>
  <div class="calc-results">
   <div class="calc-area"><span>Загальна площа</span><strong id="calcArea">0,00 <small>м²</small></strong></div>
   <div class="calc-total"><span>До сплати</span><strong id="calcTotal">0,00 <small>грн</small></strong></div>
  </div>
  <div class="calc-actions"><button class="btn primary" id="calculate" type="button">✓ РОЗРАХУВАТИ</button><button class="btn calc-reset" id="calcReset" type="button">Очистити</button></div>
  <p class="calc-note">Вводьте значення через кому або крапку. Наприклад: 2,5 або 2.5. Розрахунок без урахування запасу на підрізання.</p>
 </section>`;
 const update=()=>{
  const w=num('cw'),l=num('cl'),p=num('cp');
  const area=w>0&&l>0?w*l:0,total=area>0&&p>0?area*p:0;
  document.getElementById('calcArea').innerHTML=`${fmt(area)} <small>м²</small>`;
  document.getElementById('calcTotal').innerHTML=`${fmt(total)} <small>грн</small>`;
 };
 ['cw','cl','cp'].forEach(id=>document.getElementById(id).addEventListener('input',update));
 document.getElementById('calculate').onclick=()=>{
  const w=num('cw'),l=num('cl'),p=num('cp');
  if(w<=0||l<=0||p<=0){alert('Введіть ширину, довжину та ціну більше нуля.');return}
  update();
 };
 document.getElementById('calcReset').onclick=()=>{
  ['cw','cl','cp'].forEach(id=>document.getElementById(id).value='');
  update();document.getElementById('cw').focus();
 };
}
function num(id){return Number((document.getElementById(id).value||'').replace(',','.'))||0}function fmt(n){return n.toLocaleString('uk-UA',{minimumFractionDigits:2,maximumFractionDigits:2})}
const modal=document.getElementById('modal'),mc=document.getElementById('modalContent');function openModal(html){mc.innerHTML=html;modal.classList.remove('hidden')}function closeModal(){modal.classList.add('hidden')}document.getElementById('closeModal').onclick=closeModal;modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
function callPhone(n){location.href='tel:'+n}
function orderForm(id){let p=products.find(x=>x.id===id);if(!p)return;openModal(`<h2>Замовлення</h2><p>${esc(p.name)} · ${esc(p.brand)} · ${p.price} грн/м²</p><label>Ваше ім’я</label><input id="oname" placeholder="Як до вас звертатися?"><label>Телефон</label><div class="row"><input id="ophone" placeholder="Ваш номер" inputmode="tel"><button class="btn mic" id="voiceOrder" type="button">🎙</button></div><label>Місто та коментар</label><textarea id="ocomment" rows="3" placeholder="Місто, площа, побажання"></textarea><button class="btn primary" id="sendViber">НАДІСЛАТИ У VIBER</button><p class="hint">Текст замовлення буде скопійовано. Оберіть контакт магазину у Viber та вставте повідомлення.</p>`);voice('voiceOrder','ophone');document.getElementById('sendViber').onclick=()=>{let text=`Замовлення Linoleum Prime\nТовар: ${p.name}\nВиробник: ${p.brand}\nЦіна: ${p.price} грн/м²\nІм’я: ${document.getElementById('oname').value}\nТелефон: ${document.getElementById('ophone').value}\nКоментар: ${document.getElementById('ocomment').value}`;navigator.clipboard?.writeText(text).catch(()=>{});location.href='viber://chat?number='+PHONE1.replace('+','');setTimeout(()=>alert('Якщо Viber не відкрився, зателефонуйте нам. Текст замовлення скопійовано, якщо дозвіл на копіювання доступний.'),700)}}
function voice(buttonId,inputId){let b=document.getElementById(buttonId);if(!b)return;b.onclick=()=>{let SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){alert('Голосовий ввід можна використати через мікрофон клавіатури Android. Натисніть поле та значок мікрофона на клавіатурі.');return}let rec=new SR();rec.lang='uk-UA';rec.onresult=e=>{document.getElementById(inputId).value+=(document.getElementById(inputId).value?' ':'')+e.results[0][0].transcript};rec.start()}}
document.getElementById('adminOpen').onclick=()=>showAdminLogin();
function showAdminLogin(){
 if(isAdmin){adminPanel();return}
 openModal(`<h2>Вхід адміністратора</h2><p class="hint">Введіть пароль власника магазину.</p><label>Пароль адміністратора</label><input id="adminPassword" type="password" autocomplete="current-password" placeholder="Введіть пароль"><button class="btn primary" id="passwordLogin">УВІЙТИ</button>`);
 document.getElementById('passwordLogin').onclick=async()=>{
  const password=document.getElementById('adminPassword').value;
  if(!password){alert('Введіть пароль.');return}
  const button=document.getElementById('passwordLogin');button.disabled=true;button.textContent='ПЕРЕВІРКА...';
  try{adminPassword=password;await adminCall('login');isAdmin=true;adminPanel()}
  catch(error){adminPassword='';alert(error.message);button.disabled=false;button.textContent='УВІЙТИ'}
 }
}
function adminPanel(){if(!isAdmin){alert('Спочатку введіть пароль адміністратора.');return}openModal(`<h2>Адмін-панель</h2><p class="hint">Ви увійшли як адміністратор Linoleum Prime.</p><button class="btn primary" id="addProduct">＋ ДОДАТИ ТОВАР</button><button class="btn small" id="logoutAdmin">ВИЙТИ</button><div>${products.map(p=>`<div class="adminrow">${p.photo?`<img src="${p.photo}">`:''}<b>${esc(p.name)}</b><div class="muted">${esc(p.brand)} · ${p.price} грн/м²</div><button class="btn small" data-edit="${p.id}">Редагувати</button><button class="btn small danger" data-delete="${p.id}">Видалити</button><div style="clear:both"></div></div>`).join('')}</div>`);document.getElementById('addProduct').onclick=()=>editProduct();document.getElementById('logoutAdmin').onclick=()=>{isAdmin=false;adminPassword='';closeModal()};document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editProduct(b.dataset.edit));document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Видалити товар?')){try{await removeCloudProduct(b.dataset.delete);adminPanel()}catch(e){alert('Не вдалося видалити: '+e.message)}}})}
function editProduct(id=null){let p=id?products.find(x=>String(x.id)===String(id)):{name:'',brand:'Алекс',width:'',price:'',description:'',photo:'',kind:'wood'};openModal(`<h2>${id?'Редагування':'Новий товар'}</h2><label>Назва товару</label><input id="pn" value="${esc(p.name)}"><label>Виробник</label><select id="pb">${['Алекс','Лінопласт','Tarkett'].map(x=>`<option ${p.brand===x?'selected':''}>${x}</option>`).join('')}</select><label>Ширина рулону</label><input id="pw" value="${esc(p.width||'')}" placeholder="Наприклад 3,5 м"><label>Ціна за м², грн</label><input id="pp" inputmode="decimal" value="${esc(p.price)}"><label>Опис товару</label><textarea id="pd" rows="3">${esc(p.description||'')}</textarea><label>Фото з галереї телефона</label><input id="pf" type="file" accept="image/*"><img id="preview" class="photo-preview" ${p.photo?`src="${p.photo}"`:'hidden'}><button class="btn primary" id="saveProduct">ЗБЕРЕГТИ ТОВАР</button>`);let newPhoto=p.photo||'',photoFile=null;document.getElementById('pf').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let bitmap=await createImageBitmap(f);let maxSide=1100,scale=Math.min(1,maxSide/Math.max(bitmap.width,bitmap.height));let canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));let ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();newPhoto=canvas.toDataURL('image/jpeg',0.72);if(newPhoto.length>850000)newPhoto=canvas.toDataURL('image/jpeg',0.58);photoFile=await (await fetch(newPhoto)).blob();let im=document.getElementById('preview');im.src=newPhoto;im.hidden=false;alert('Фото підготовлено та автоматично зменшено для швидкого завантаження.')}catch(err){alert('Не вдалося прочитати це фото. Спробуйте інше зображення у форматі JPG або PNG.');e.target.value=''}};document.getElementById('saveProduct').onclick=async()=>{let name=document.getElementById('pn').value.trim(),price=Number(document.getElementById('pp').value.replace(',','.'));if(!name||!price||price<=0){alert('Вкажіть назву та коректну ціну.');return}try{const item={id,name,brand:document.getElementById('pb').value,width:document.getElementById('pw').value.trim(),price,description:document.getElementById('pd').value.trim(),photo:p.photo||''};await saveCloudProduct(item,photoFile?newPhoto:null);adminPanel()}catch(err){alert('Не вдалося зберегти товар: '+err.message)}}}
render();loadProducts();
db.channel('public-products').on('postgres_changes',{event:'*',schema:'public',table:'products'},()=>loadProducts()).subscribe();
