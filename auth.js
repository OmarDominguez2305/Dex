(function () {
  "use strict";
  const client = window.dexSupabase;
  const $ = id => document.getElementById(id);
  const form = $("authForm");
  if (!client || !form) return;
  const emailInput=$("authEmail"), passwordInput=$("authPassword"), nameInput=$("authName");
  const status=$("authStatus"), submit=$("authSubmit"), switchMode=$("authSwitch");
  const title=$("authTitle"), description=$("authDescription"), nameField=$("authNameField");
  const logout=$("authLogout"), accountPanel=$("accountPanel"), formPanel=$("authFormPanel");
  let mode="login";
  function message(value,error){status.textContent=value||"";status.classList.toggle("error",!!error);status.classList.toggle("success",!error&&!!value);}
  function finishLogin(){localStorage.setItem("dex.auth.lastSeen.v1",String(Date.now()));const next=new URLSearchParams(location.search).get("next");if(next&&next.startsWith("/")&&!next.startsWith("//"))location.replace(next);}
  function setMode(next){
    mode=next;const signup=mode==="signup";
    title.textContent=signup?"Crear cuenta":"Iniciar sesión";
    description.textContent=signup?"Crea tu cuenta para preparar la sincronización de tus datos entre dispositivos.":"Accede a tu cuenta de DEX.";
    nameField.hidden=!signup;nameInput.required=signup;
    submit.textContent=signup?"Crear cuenta":"Entrar";
    switchMode.textContent=signup?"Ya tengo cuenta · Iniciar sesión":"Crear una cuenta";
    message("");
  }
  async function refreshSession(){
    const {data,error}=await client.auth.getSession();
    if(error)message(error.message,true);
    const user=data&&data.session&&data.session.user;
    formPanel.hidden=!!user;accountPanel.hidden=!user;
    if(user)$("accountEmail").textContent=user.email||"Sesión iniciada";
  }
  switchMode.addEventListener("click",()=>setMode(mode==="login"?"signup":"login"));
  form.addEventListener("submit",async event=>{
    event.preventDefault();const email=emailInput.value.trim(),password=passwordInput.value;
    if(!email||!password)return;
    submit.disabled=true;message(mode==="signup"?"Creando cuenta...":"Iniciando sesión...");
    try{
      if(mode==="signup"){
        const {data,error}=await client.auth.signUp({email,password,options:{data:{display_name:nameInput.value.trim()},emailRedirectTo:window.location.origin+window.location.pathname}});
        if(error)throw error;
        message(data.session?"Cuenta creada. Ya tienes la sesión iniciada.":"Cuenta creada. Revisa tu correo para confirmar el registro.");if(data.session)finishLogin();
      }else{
        const {error}=await client.auth.signInWithPassword({email,password});
        if(error)throw error;
        message("Sesión iniciada correctamente.");finishLogin();
      }
      await refreshSession();
    }catch(error){message(error.message||"No se pudo completar la operación.",true);}
    finally{submit.disabled=false;}
  });
  logout.addEventListener("click",async()=>{
    logout.disabled=true;const {error}=await client.auth.signOut();logout.disabled=false;
    if(error)message(error.message,true);else{message("Sesión cerrada.");await refreshSession();}
  });
  client.auth.onAuthStateChange(()=>{refreshSession();});
  setMode("login");refreshSession();
})();