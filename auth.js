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
  const refreshButton=$("refreshAccount");
  let mode="login", dashboardBusy=false;
  function message(value,error){status.textContent=value||"";status.classList.toggle("error",!!error);status.classList.toggle("success",!error&&!!value);}
  function finishLogin(){localStorage.setItem("dex.auth.lastSeen.v1",String(Date.now()));const next=new URLSearchParams(location.search).get("next");if(next&&next.startsWith("/")&&!next.startsWith("//"))location.replace(next);}
  function setMode(next){
    mode=next;const signup=mode==="signup";
    title.textContent=signup?"Crear cuenta":"Iniciar sesión";
    description.textContent=signup?"Crea tu cuenta para sincronizar tus datos entre dispositivos.":"Accede a tu cuenta de DEX.";
    nameField.hidden=!signup;nameInput.required=signup;
    submit.textContent=signup?"Crear cuenta":"Entrar";
    switchMode.textContent=signup?"Ya tengo cuenta · Iniciar sesión":"Crear una cuenta";
    message("");
  }
  const readLocal=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key)||"null");return value??fallback;}catch(_){return fallback;}};
  function setStat(id,value){const node=$(id);if(node)node.textContent=String(value);}
  async function refreshDashboard(user){
    if(dashboardBusy)return;dashboardBusy=true;
    const pill=$("syncStatus");if(pill){pill.textContent="Consultando...";pill.className="sync-pill";}
    const localCards=readLocal("dex.card.collection.v1",{});
    const localFavorites=readLocal("dex-favorite-cards",[]);
    const localAbilities=readLocal("dex.abilities.owned.v1",{});
    const raidAbilities=readLocal("dex.raidMaster.cardAbilities.v1",{});
    const localTeams=readLocal("dex.raidMaster.teams.v1",[]);
    setStat("statCards",Object.values(localCards).filter(x=>x&&x.owned).length);
    setStat("statFavorites",Array.isArray(localFavorites)?localFavorites.length:0);
    const ownedNames=new Set();
    Object.entries(localAbilities||{}).forEach(([key,value])=>{if(value&&value.owned)ownedNames.add(key.split("::")[0]);});
    Object.entries(raidAbilities||{}).forEach(([key,value])=>{if(value&&value.owned)ownedNames.add(key);});
    setStat("statAbilities",ownedNames.size);
    setStat("statTeams",Array.isArray(localTeams)?localTeams.length:0);
    try{
      const queries=await Promise.all([
        client.from("card_collection").select("luvi_id",{count:"exact",head:true}).eq("user_id",user.id).eq("owned",true),
        client.from("card_favorites").select("luvi_id",{count:"exact",head:true}).eq("user_id",user.id),
        client.from("ability_inventory").select("ability_key",{count:"exact",head:true}).eq("user_id",user.id).eq("owned",true),
        client.from("raid_teams").select("name",{count:"exact",head:true}).eq("user_id",user.id)
      ]);
      const failed=queries.find(result=>result.error);if(failed)throw failed.error;
      setStat("statCards",queries[0].count||0);setStat("statFavorites",queries[1].count||0);
      setStat("statAbilities",queries[2].count||0);setStat("statTeams",queries[3].count||0);
      if(pill){pill.textContent="Datos de tu cuenta";pill.classList.add("ok");}
    }catch(error){
      console.warn("DEX account summary:",error);
      if(pill){pill.textContent="Resumen local · nube pendiente";pill.classList.add("warn");}
    }finally{dashboardBusy=false;}
  }
  async function refreshSession(){
    const {data,error}=await client.auth.getSession();
    if(error)message(error.message,true);
    const user=data&&data.session&&data.session.user;
    formPanel.hidden=!!user;accountPanel.hidden=!user;
    if(user){$("accountEmail").textContent=user.email||"Sesión iniciada";refreshDashboard(user);}
  }
  switchMode.addEventListener("click",()=>setMode(mode==="login"?"signup":"login"));
  if(refreshButton)refreshButton.addEventListener("click",async()=>{
    refreshButton.disabled=true;
    try{const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session)await refreshDashboard(data.session.user);}
    catch(error){message(error.message||"No se pudo actualizar el resumen.",true);}
    finally{refreshButton.disabled=false;}
  });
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