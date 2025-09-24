import React, {useState} from 'react';

export default function Login(){
  const [email,setEmail] = useState('');
  const [logged,setLogged] = useState(false);
  const login = (e)=>{ e.preventDefault(); setLogged(true); alert('Logged in (mock) as '+email); };

  if (logged) return <div>✅ Logged in</div>;
  return (
    <form onSubmit={login}>
      <input placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
      <button type="submit">Login</button>
    </form>
  );
}