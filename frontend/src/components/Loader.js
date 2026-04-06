import React from 'react';

const Loader = () => (
  <div style={{display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem'}}>
    <div className="spinner" style={{width:48, height:48, borderRadius:24, border:'6px solid rgba(0,0,0,0.08)', borderTopColor:'#2563eb', animation:'spin 1s linear infinite'}} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

export default Loader;
