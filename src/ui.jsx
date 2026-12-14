import React from 'react';

const paths={
 home:<><path d="m3.5 11 8.5-7 8.5 7"/><path d="M5.5 10v10h13V10M10 20v-6h4v6"/></>,
 store:<><path d="M4 9l1.4-5h13.2L20 9v2a2.7 2.7 0 0 1-4 2.2 2.8 2.8 0 0 1-4 0 2.8 2.8 0 0 1-4 0A2.7 2.7 0 0 1 4 11V9Z"/><path d="M5.5 13.5V20h13v-6.5M10 20v-4h4v4M4 9h16"/></>,

 search:<><circle cx="11" cy="11" r="6.6"/><path d="m16 16 4 4"/></>,
 bag:<><path d="M5 8h14l1.2 12H3.8L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
 heart:<path d="M20.8 8.8c0 4.6-8.8 9.4-8.8 9.4s-8.8-4.8-8.8-9.4a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z"/>,
 plus:<path d="M12 5v14M5 12h14"/>,minus:<path d="M5 12h14"/>,check:<path d="m5 12 4 4L19 6"/>,
 chevron:<path d="m7 10 5 5 5-5"/>,menu:<path d="M4 8h16M4 16h16"/>,
 hanger:<><path d="M10 7a2 2 0 1 1 3 2l-1 1v2"/><path d="m12 12-8 5a1 1 0 0 0 .5 2h15a1 1 0 0 0 .5-2l-8-5Z"/></>,
 pin:<><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></>,
};
export function Icon({name,cls='h-5 w-5'}){
 return <svg className={cls} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
export const media=file=>'/media/'+file;
export function Logo({white=false}){
 return <img className="logo" src={media(white?'kimberly-logo-white.svg':'kimberly-logo.svg')} alt="Kimberly Fashion" width="439" height="162"/>;
}
export function ProductImage({product,lazy=true}){
 return <img className="product-image" src={media(product.image)} alt={product.alt} width="512" height="512" loading={lazy?'lazy':'eager'}/>;
}
export function PageTitle({title,label='Kimberly Fashion',description}){
 return <div className="page-heading"><span className="eyebrow kicker">{label}</span><h1 className="display">{title}</h1>{description&&<p>{description}</p>}</div>;
}
export function Empty({children,href='/store',action='Browse the collection'}){
 return <div className="empty"><p>{children}</p><a className="btn btn-outline mt-4" href={href}>{action}</a></div>;
}
