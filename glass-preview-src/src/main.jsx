import React,{useMemo,useState,useEffect,useRef,Children,cloneElement} from 'react';
import {createRoot} from 'react-dom/client';
import {BookOpen,Heart,Shuffle,NotebookPen,Package,Plus,Search,SlidersHorizontal,Clock,ArrowUpRight,X,ChevronDown,ChevronLeft,Check} from 'lucide-react';
import {GlassCard as WebGLCard} from './components/liquid-glass/glass-card';
import {GlassButton as WebGLButton} from './components/liquid-glass/glass-button';
import {GlassTabs as WebGLTabs} from './components/liquid-glass/glass-tabs';
import {GlassTabBar as WebGLTabBar,GlassTabBarPanel as WebGLTabBarPanel} from './components/liquid-glass/glass-tab-bar';
import {GlassSurfaceProvider} from './components/liquid-glass/glass-surface';
import data from '../../recipes.json';
import {estimateTime,timeLabel} from './time.js';
import './style.css';
// Keep the previous WebGL implementation available for comparison. The stable default
// uses CSS surfaces; changing pages cannot misclassify the backdrop tone or remount canvases.
const fullGlass=new URLSearchParams(location.search).get('glass')==='full';
function GlassCard({children,className='',surface,tintAmount,...rest}){
 if(fullGlass)return <WebGLCard className={className} surface={surface} tintAmount={tintAmount} {...rest}>{children}</WebGLCard>;
 return <article className={'lite-card '+className} {...rest}>{children}</article>;
}
function GlassButton({children,className='',size='md',asChild,icon,material,...rest}){
 if(fullGlass)return <WebGLButton className={className} size={size} asChild={asChild} icon={icon} material={material} {...rest}>{children}</WebGLButton>;
 const cls='lite-button lite-'+size+' '+(material==='tinted'?'lite-tinted ':'')+className;
 if(asChild){const child=Children.only(children);return cloneElement(child,{...rest,className:cls+' '+(child.props.className||'')},icon,child.props.children)}
 return <button type="button" className={cls} {...rest}>{icon}{children}</button>;
}
function MealTabs({value,onValueChange,options}){
 const ref=useRef(null),active=useRef(null);
 useEffect(()=>{const scroller=ref.current?.parentElement,selected=active.current;if(!fullGlass&&scroller&&selected){const left=selected.offsetLeft,right=left+selected.offsetWidth;if(left<scroller.scrollLeft)scroller.scrollLeft=left;else if(right>scroller.scrollLeft+scroller.clientWidth)scroller.scrollLeft=right-scroller.clientWidth;}},[value]);
 if(fullGlass)return <WebGLTabs size="lg" aria-label="Приём пищи" value={value} onValueChange={onValueChange} options={options} highlightClassName="bg-[#e3d4f6]"/>;
 return <div ref={ref} className="lite-meals" role="group" aria-label="Приём пищи">{options.map(o=><button key={o.value} ref={value===o.value?active:null} type="button" aria-pressed={value===o.value} onClick={()=>onValueChange(o.value)}>{o.label}</button>)}</div>;
}
const navTint=['#E4D4F6','#F5DCEF','#E5D8F7','#D6E8FA','#D3EFEB'];
function Navigation({items,value,onValueChange,children}){
 if(fullGlass)return <WebGLTabBar items={items} value={value} onValueChange={onValueChange} aria-label="Разделы" lens="liquid" className="bottom-nav">{children}</WebGLTabBar>;
 const active=items.findIndex(n=>n.value===value);
 return <>{Children.toArray(children).find(c=>c.props.value===value)}<nav aria-label="Разделы" className="bottom-nav lite-nav"><div className="lite-nav-lens" aria-hidden="true" style={{transform:'translate3d('+active*100+'%,0,0)',backgroundColor:navTint[active]}}/>{items.map(n=><button type="button" key={n.value} aria-current={value===n.value?'page':undefined} onClick={()=>onValueChange(n.value)}>{n.icon}<span>{n.label}</span></button>)}</nav></>;
}
function GlassTabBarPanel({value,children,keepMounted}){return fullGlass?<WebGLTabBarPanel value={value} keepMounted={keepMounted}>{children}</WebGLTabBarPanel>:<section aria-label={nav.find(n=>n.value===value)?.label}>{children}</section>}
const legacy='https://alexkamelskihgg-lgtm.github.io/recipes/';
const low=s=>String(s).toLowerCase().replace(/ё/g,'е');
const products=[['Творог',/творог/],['Греческий йогурт',/греческ.*йогурт/],['Яйца',/яйц/],['Курица',/кур[иы]/],['Мясо',/индейк|говяд|свинин|телятин|баранин|фарш/],['Рыба',/рыб|лосос|треск|хек|тунец|форел|семг/],['Морепродукты',/креветк|кальмар|мидии/],['Крупы',/^(рис\b|рис\s|рис$|гречк|овсян|булгур|манк|пшено|киноа)/],['Сыр',/сыр|моцарелл|фета/],['Овощи',/помидор|капуст|огур|картоф|морков|брокколи|кабач|шпинат|томат/],['Фрукты',/банан|яблок|ягод|груш|апельсин|клубник|малин/],['Молочное',/молок|сливк|кефир|сметан|йогурт/],['Мука',/мук/],['Бобовые',/фасол|чечевиц|нут/]];
const recipes=data.map(r=>({...r,meals:[...new Set([...(r.categories||[r.category]),...(r.tags||[]).filter(t=>low(t)==='ланчбокс').map(()=> 'Ланчбокс')])],time:estimateTime(r),products:products.filter(([_,re])=>r.ingredients.some(s=>re.test(low(s).split(' — ')[0]))).map(([n])=>n),search:low([r.title,...r.ingredients,...r.tags].join(' '))}));
const meals=['Все','Завтрак','Обед','Ужин','Ланчбокс','Напитки','Соусы'];
const nav=[{value:'home',label:'Рецепты',icon:<BookOpen style={{color:"#8261b1"}}/>},{value:'fav',label:'Избранное',icon:<Heart style={{color:"#D66DC9"}}/>},{value:'rng',label:'Колесо',icon:<Shuffle style={{color:"#8261b1"}}/>},{value:'diary',label:'Дневник',icon:<NotebookPen style={{color:"#648EB8"}}/>},{value:'stock',label:'Запасы',icon:<Package style={{color:"#459E9D"}}/>}];
function Macro({r}){const k=r.kbzhu;return k?<div className="macros" title={k.per||'КБЖУ'}><span className="energy">{k.kcal??'—'} ккал</span><span>Б <b>{k.p??'—'}</b></span><span>Ж <b>{k.f??'—'}</b></span><span>У <b>{k.c??'—'}</b></span><span className="basis">{/порц/.test(k.per||'')?'на порцию':k.per||''}</span></div>:null}
function RecipeCard({r,favorite,onFavorite,onOpen}){return <GlassCard surface="frosted" tintAmount={0.34} className="recipe rounded-[24px]"><button className="recipe-main" onClick={()=>onOpen(r)}><div className="recipe-top"><span className="meal-label">{r.category}</span><span className="time"><Clock size={14}/>{timeLabel(r.time)}</span></div><h2>{r.title}</h2><Macro r={r}/></button><button className={'favorite '+(favorite?'selected':'')} aria-pressed={favorite} aria-label={(favorite?'Убрать из избранного: ':'В избранное: ')+r.title} onClick={()=>onFavorite(r.id)}><Heart size={21} fill={favorite?'currentColor':'none'}/></button></GlassCard>}
function App(){
 const [page,setPage]=useState('home'),[q,setQ]=useState(''),[meal,setMeal]=useState('Все'),[filters,setFilters]=useState([]),[sort,setSort]=useState(''),[filterOpen,setFilterOpen]=useState(false),[limit,setLimit]=useState(8),[fav,setFav]=useState([]),[detail,setDetail]=useState(null),[choice,setChoice]=useState(null);
 const results=useMemo(()=>{const res=recipes.filter(r=>(meal==='Все'||r.meals.includes(meal))&&low(q).trim().split(/\s+/).every(w=>r.search.includes(w))&&(!filters.length||filters.some(f=>r.products.includes(f))));if(sort==='time')res.sort((a,b)=>(a.time?.minutes??Infinity)-(b.time?.minutes??Infinity));if(sort==='protein')res.sort((a,b)=>(b.kbzhu?.p??0)-(a.kbzhu?.p??0));return res},[q,meal,filters,sort]);
 useEffect(()=>{setLimit(8);setChoice(null)},[q,meal,filters,sort]);
 useEffect(()=>{window.scrollTo({top:0,behavior:'instant'})},[page]);
 const toggle=f=>setFilters(a=>a.includes(f)?a.filter(x=>x!==f):[...a,f]);
 const toggleFav=id=>setFav(a=>a.includes(id)?a.filter(x=>x!==id):[...a,id]);
 const open=r=>setDetail(r);
 const cards=(rs)=> <div className="recipe-grid">{rs.slice(0,limit).map(r=><RecipeCard key={r.id} r={r} favorite={fav.includes(r.id)} onFavorite={toggleFav} onOpen={open}/>)}{rs.length>limit&&<GlassButton className="load-more" onClick={()=>setLimit(v=>v+8)} icon={<ChevronDown/>}>Ещё рецепты</GlassButton>}{!rs.length&&<p className="empty">Ничего не нашлось. Попробуй изменить фильтры.</p>}</div>;
 return <GlassSurfaceProvider surface="hybrid"><div className="background" aria-hidden="true"/><main className="shell"><header className="top"><div className="brand">RecipeBook</div><GlassButton size="sm" asChild><a href={legacy} target="_blank" rel="noreferrer">К рабочей версии <ArrowUpRight size={14}/></a></GlassButton></header><Navigation items={nav} value={page} onValueChange={setPage}>
 <GlassTabBarPanel value="home" keepMounted={false}><div className="heading"><h1>Рецепты <Heart className="heading-heart" size={30}/></h1><GlassButton size="md" asChild className="add"><a href={legacy+'#add'} target="_blank" rel="noreferrer" aria-label="Добавить рецепт в рабочей версии"><Plus size={18}/><span>Свой рецепт</span></a></GlassButton></div>
 <label className="search"><Search size={20}/><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Название, ингредиент, тег" aria-label="Поиск рецептов"/>{q&&<button aria-label="Очистить поиск" onClick={()=>setQ('')}><X size={17}/></button>}</label>
 <div className="meal-scroll"><MealTabs value={meal} onValueChange={setMeal} options={meals.map(m=>({value:m,label:m}))}/></div>
 <div className="toolbar"><GlassButton size="md" icon={<SlidersHorizontal/>} onClick={()=>setFilterOpen(true)}>Фильтры{filters.length?' · '+filters.length:''}</GlassButton><span className="count">{results.length} из {recipes.length} рецептов</span></div>
 {filters.length>0&&<div className="chips">{filters.map(f=><button key={f} className="chip on" onClick={()=>toggle(f)}>{f} <X size={13}/></button>)}</div>}{cards(results)}</GlassTabBarPanel>
 <GlassTabBarPanel value="fav" keepMounted={false}><h1>Избранное <Heart className="heading-heart" size={30}/></h1><p className="muted">Избранное в прототипе сохраняется только до закрытия страницы.</p>{cards(recipes.filter(r=>fav.includes(r.id)))}</GlassTabBarPanel>
 <GlassTabBarPanel value="rng" keepMounted={false}><h1>Колесо</h1><p className="muted">Случайный рецепт из текущей подборки ({results.length}).</p><div className="wheel-deco"><Shuffle size={60}/></div><GlassButton onClick={()=>setChoice(results[Math.floor(Math.random()*results.length)]||null)} disabled={!results.length} size="lg" className="load-more">Выбрать блюдо</GlassButton>{choice&&<RecipeCard r={choice} favorite={fav.includes(choice.id)} onFavorite={toggleFav} onOpen={open}/>}</GlassTabBarPanel>
 {['diary','stock'].map(p=><GlassTabBarPanel key={p} value={p} keepMounted={false}><h1>{p==='diary'?'Дневник':'Запасы'}</h1><p className="muted">Этот раздел продолжает работать в основной версии. Сейчас тестируем дизайн библиотеки.</p><GlassButton size="lg" asChild><a href={legacy+'#'+p} target="_blank" rel="noreferrer">Открыть рабочий раздел <ArrowUpRight size={16}/></a></GlassButton></GlassTabBarPanel>)}
 </Navigation></main>
 {filterOpen&&<div className="overlay" onClick={()=>setFilterOpen(false)}><section className="sheet" role="dialog" aria-modal="true" aria-label="Фильтры" onClick={e=>e.stopPropagation()}><div className="sheet-title"><h2>Фильтры</h2><button aria-label="Закрыть" onClick={()=>setFilterOpen(false)}><X/></button></div><h3>Продукты</h3><div className="chips">{products.map(([p])=><button className={'chip '+(filters.includes(p)?'on':'')} aria-pressed={filters.includes(p)} key={p} onClick={()=>toggle(p)}>{p}{filters.includes(p)&&<Check size={14}/>}</button>)}</div><h3>Сортировка</h3><select value={sort} onChange={e=>setSort(e.target.value)}><option value="">По умолчанию</option><option value="time">Сначала быстрые</option><option value="protein">Больше белка</option></select><div className="sheet-actions"><GlassButton onClick={()=>{setFilters([]);setSort('')}}>Сбросить</GlassButton><GlassButton material="tinted" className="bg-[#cbb5ec] text-[#32264f]" onClick={()=>setFilterOpen(false)}>Показать ({results.length})</GlassButton></div></section></div>}
 {detail&&<div className="overlay" onClick={()=>setDetail(null)}><section className="sheet detail" role="dialog" aria-modal="true" aria-label={detail.title} onClick={e=>e.stopPropagation()}><div className="sheet-title"><h2>{detail.title}</h2><button onClick={()=>setDetail(null)} aria-label="Закрыть рецепт"><X/></button></div><span className="time"><Clock size={16}/>{timeLabel(detail.time)}</span><Macro r={detail}/><h3>Ингредиенты</h3><ul>{detail.ingredients.map((i,n)=><li key={n}>{i}</li>)}</ul><h3>Приготовление</h3><ol>{detail.steps.map((s,n)=><li key={n}>{s}</li>)}</ol><p className="muted">{detail.note}</p><GlassButton asChild size="lg"><a href={legacy+'#r-'+encodeURIComponent(detail.id)} target="_blank" rel="noreferrer">Открыть с таймерами и заметками <ArrowUpRight size={16}/></a></GlassButton></section></div>}
 </GlassSurfaceProvider>;
}
createRoot(document.getElementById('root')).render(<App/>);
