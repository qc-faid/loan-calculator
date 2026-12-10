(function(){
  // ---- 2026–27 loan limits. Update these numbers each award year. ----
  // Undergraduate yearly limits: [total, of which Subsidized max]
  var UG = {
    dep:{fr:[5500,3500],so:[6500,4500],jr:[7500,5500],sr:[7500,5500]},
    ind:{fr:[9500,3500],so:[10500,4500],jr:[12500,5500],sr:[12500,5500]}
  };
  var GR = {graduate:20500, professional:50000};              // graduate yearly limits (Unsubsidized only)
  var UG_FT = 24, GR_FT = 18;                                  // full-time credits per year
  // ---------------------------------------------------------------------
  var GRADE_NAME = {fr:"Freshman",so:"Sophomore",jr:"Junior",sr:"Senior"};
  var GRADE_YEAR = {fr:"first-year",so:"second-year",jr:"third-year",sr:"fourth-year"};
  // Grade level for loans comes from earned credits: 0–29, 30–59, 60–89, 90+
  function gradeOf(earned){ var n = numOf(earned); if(n===null) return null; return n<30 ? "fr" : n<60 ? "so" : n<90 ? "jr" : "sr"; }

  var form = document.getElementById("f");
  var $ = function(id){return document.getElementById(id)};
  var fmt = function(n){return Math.round(n).toLocaleString("en-US")};
  var money = function(n){return "$"+fmt(n)};
  var trim = function(n,d){return String(Number(n.toFixed(d)))};
  var esc = function(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var numOf = function(v){ if(v===null || v===undefined || String(v).trim()==="") return null; var n=Number(v); return isFinite(n) && n>=0 ? n : null; };

  // ---- read the form ----
  function radio(n){ var e = form.querySelector('input[name="'+n+'"]:checked'); return e ? e.value : null; }
  function read(){
    var s = {
      level: radio("level"), dep: radio("dep"), grade: radio("grade"), gtype: "graduate",
      period: radio("period"), term: radio("term"),
      subOnly: form.elements.subOnly.checked,
      earned: form.elements.earned.value, fall: form.elements.fall.value, spring: form.elements.spring.value, req: form.elements.req.value
    };
    var isUG = s.level!=="grad", one = s.period==="one";
    s.singleTerm = isUG && one; s.finalTerm = !isUG && one;
    s.uterm = s.lterm = s.term;
    if(!isUG) s.subOnly = false;
    return s;
  }

  // ---- show or hide inputs that depend on other answers ----
  function sync(s){
    var isUG = s.level!=="grad", one = s.period==="one";
    var show = { ug: isUG, one: one };
    form.querySelectorAll("[data-if]").forEach(function(el){ el.hidden = !show[el.getAttribute("data-if")]; });
    $("fallWrap").hidden = one && s.term==="spring";
    $("springWrap").hidden = one && s.term==="fall";
    $("credFields").classList.toggle("one", one);
    $("oneHint").textContent = isUG
      ? "For a loan in only one semester when you're not graduating. Your loan is based on half the yearly limit and that semester's credits."
      : "For your last semester before graduating. Your loan is based on half the yearly limit and that semester's credits.";
    $("credHelp").textContent = isUG
      ? "Full time is 12 credits a semester. You need at least 6 in a semester to get a loan for it. Count only courses toward your degree."
      : "Full time is 9 credits a semester. You need at least 4.5 in a semester to get a loan for it. Count only courses toward your degree.";
  }

  // ---- is there enough to estimate? ----
  function ready(s){
    if(s.level!=="grad" && !s.grade) return "Choose your class level and enter your credits to see your estimate.";
    var f = ["fall","spring"].filter(function(id){ return !$(id+"Wrap").hidden; });
    for(var i=0;i<f.length;i++){ var v = numOf(s[f[i]]); if(v===null) return "Enter your credits to see your estimate."; if(v>30) return "Credits must be between 0 and 30."; }
    if(String(s.req).trim()!=="" && numOf(s.req)===null) return "Enter the amount as a number, like 5000.";
    return "";
  }

  // ---- the loan math ----
  function compute(s){
    var isUG = s.level!=="grad";
    var gt = s.gtype || "graduate";
    var finalT = !isUG && gt==="graduate" && s.finalTerm;
    var singleT = isUG && s.singleTerm;
    var termT = finalT || singleT;
    var lterm = finalT ? s.lterm : s.uterm;
    var subOnly = isUG && s.subOnly;
    var dep = s.dep;
    var indLimits = dep==="ind";
    var fall = numOf(s.fall), spring = numOf(s.spring);
    if(termT){ if(lterm==="fall") spring = 0; else fall = 0; }
    var ft = isUG ? UG_FT : GR_FT;
    var flags = [], L = [];
    var req = numOf(s.req);

    var total, subMax, unsubMax, program;
    if(isUG){
      var grade = s.grade;
      var tbl = indLimits ? UG.ind : UG.dep;
      total = tbl[grade][0]; subMax = tbl[grade][1]; unsubMax = total - subMax;
      program = (dep==="ind"?"Independent":"Dependent")+" undergraduate, "+GRADE_NAME[grade].toLowerCase();
    } else {
      total = GR[gt]; subMax = 0; unsubMax = total;
      program = gt==="graduate" ? "Graduate student" : "Professional student";
    }

    var B = function(t,c){L.push({k:"bullet",t:t,c:c})}, H = function(t){L.push({k:"head",t:t})};
    var dateStr = new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
    L.push({k:"title",t:"2026–27 Direct Loan Estimate"});
    var M = function(a,b){L.push({k:"meta",label:a,t:b})};
    M("Date", dateStr);
    M("You are", program);
    if(subOnly) M("Loan type", "Subsidized only");
    if(req!==null) M("You want", money(req));

    var credits = fall + spring, ratio = credits/ft, half = ft/4;
    var fallOk = fall>=half, springOk = spring>=half;
    var F = function(n){return trim(n,2)};
    var pct, sor, rawStr = trim(ratio*100,2);
    if(ratio>=1){ pct=100; sor=false; } else { pct=Math.round(ratio*100+1e-9); sor=true; }

    var sub=0, unsub=0, reduced, oneTerm=null, termName=null;
    if(termT){
      termName = lterm==="fall" ? "Fall" : "Spring";
      var tc = lterm==="fall" ? fall : spring, tft = ft/2, frac = Math.min(tc/tft, 1);
      var fracStr = frac>=1 ? "1" : trim(frac,4);
      half = tft/2;
      fallOk = lterm==="fall" && tc>=half; springOk = lterm==="spring" && tc>=half;
      sor = frac<1; pct = Math.round(frac*100);
      var tSub = isUG ? subMax/2 : 0, tUnsub = isUG ? unsubMax/2 : total/2;
      H("Your enrollment");
      if(isUG) B("You want a loan for "+termName+" only, and you're not graduating.");
      else B("You're graduating at the end of "+termName+", so your loan covers "+termName+" only.");
      B(termName+": "+F(tc)+" credits");
      if(isUG){
        B("Subsidized limit for one semester: "+money(subMax)+" ÷ 2 = "+money(tSub));
        if(!subOnly) B("Unsubsidized limit for one semester: "+money(unsubMax)+" ÷ 2 = "+money(tUnsub));
      } else B("Limit for one semester: "+money(total)+" ÷ 2 = "+money(tUnsub));
      B("Full time for one semester: "+tft+" credits");
      if(frac>=1) B("Your share: "+F(tc)+" ÷ "+tft+", which is full time, so you get 100% of the semester limit");
      else B("Your share: "+F(tc)+" ÷ "+tft+" = "+fracStr+" of the semester limit");
      if(tc<half) B(termName+" is below half time ("+F(half)+" credits), so no loan can be paid out.","flag");
      sub = Math.round(tSub*frac);
      unsub = subOnly ? 0 : Math.round(tUnsub*frac);
      L.push({k:"quick",t: isUG
        ? "Quick math: "+money(tSub)+" × "+fracStr+" = "+money(sub)+" Subsidized"+(subOnly?"":"; "+money(tUnsub)+" × "+fracStr+" = "+money(unsub)+" Unsubsidized")
        : "Quick math: "+money(tUnsub)+" × "+fracStr+" = "+money(unsub)+" Unsubsidized"});
      if(tc<half){
        L.push({k:"concl",t:"You aren't eligible for a Direct Loan for "+termName+" because you're taking fewer than "+F(half)+" credits (half time). Adding credits could make you eligible."});
        flags.push(termName+" is below half time ("+F(half)+" credits), so you aren't eligible for a loan yet. Adding credits could change that.");
        return {none:true, isUG:isUG, sub:0, unsub:0, status:"Not eligible with these credits", lines:L, flags:flags};
      }
      reduced = frac<1;
    } else {
      H("Your enrollment");
      B("Fall: "+F(fall)+" credits");
      B("Spring: "+F(spring)+" credits");
      B("Total for the year: "+F(fall)+" + "+F(spring)+" = "+F(credits)+" credits");
      B("Full time for the year: "+ft+" credits");
      if(!sor) B("Your share: "+F(credits)+" ÷ "+ft+" = "+rawStr+"%, so you get 100% of the yearly limit");
      else B("Your share: "+F(credits)+" ÷ "+ft+" = "+rawStr+"%"+(Number(rawStr)===pct?"":", rounded to "+pct+"%")+" of the yearly limit");
      oneTerm = (fall>0 && spring===0) ? "Fall" : (spring>0 && fall===0) ? "Spring" : null;
      if(oneTerm){
        B("You only have credits in "+oneTerm+", so your loan covers "+oneTerm+" only.");
        B("Your limit is still measured against a full year ("+ft+" credits), so it is "+(pct===100?"not reduced (100%).":"reduced to "+pct+"%."));
      }
      else if(!sor) B("You're full time for the year, so your loan limits are not reduced.");
      else B("You're taking fewer than "+ft+" credits for the year, so your loan limits are reduced to "+pct+"%.");
      if(fall<half && !(oneTerm==="Spring" && fall===0)) B("Fall is below half time ("+F(half)+" credits), so no loan can be paid out for fall.","flag");
      if(spring<half && !(oneTerm==="Fall" && spring===0)) B("Spring is below half time ("+F(half)+" credits), so no loan can be paid out for spring.","flag");
      L.push({k:"quick",t: !sor
        ? "Quick math: "+F(fall)+" + "+F(spring)+" = "+F(credits)+" of "+ft+" credits → 100% of the limit"
        : "Quick math: "+F(fall)+" + "+F(spring)+" = "+F(credits)+" of "+ft+" credits → "+pct+"% of the limit"});
      if(!fallOk && !springOk){
        L.push({k:"concl",t:"You aren't eligible for Direct Loans with these credits because neither semester is at least half time ("+F(half)+" credits). Adding credits could make you eligible."});
        flags.push("Neither semester is at least half time ("+F(half)+" credits), so you aren't eligible for a loan yet. Adding credits could change that.");
        return {none:true, isUG:isUG, sub:0, unsub:0, status:"Not eligible with these credits", lines:L, flags:flags};
      }
      reduced = sor;
      if(isUG){ sub=Math.round(subMax*pct/100); unsub=subOnly ? 0 : Math.round(unsubMax*pct/100); }
      else { unsub=Math.round(total*pct/100); }
      if(sor){
        H("Your loan amounts");
        if(isUG){ B("Subsidized: "+money(subMax)+" × "+pct+"% = "+money(sub)); if(!subOnly) B("Unsubsidized: "+money(unsubMax)+" × "+pct+"% = "+money(unsub)); }
        else B("Unsubsidized: "+money(total)+" × "+pct+"% = "+money(unsub));
      }
    }

    // a loan paid in only one semester can't be more than half the yearly maximum
    var halfCap = Math.floor((isUG ? (subOnly ? subMax : total) : total)/2);
    if(!termT && fallOk!==springOk && sub+unsub>halfCap){
      var e0 = sub+unsub, only = fallOk ? "Fall" : "Spring";
      sub = Math.round(sub*halfCap/e0); unsub = halfCap - sub;
      reduced = true;
      H("One-semester limit");
      B("Your loan can only be paid in "+only+", and a one-semester loan can't be more than half the yearly maximum: "+money(halfCap)+".");
      flags.push("Your loan can only be paid in "+only+", so it's limited to half the yearly maximum ("+money(halfCap)+").");
    }

    var tot = sub+unsub, concl;
    var fullMax = isUG ? (subOnly ? subMax : total) : total;
    if(termT) fullMax = fullMax/2;
    fullMax = Math.round(fullMax);
    var reduction = Math.max(0, fullMax - tot);
    if(isUG){
      concl = subOnly
        ? "You may be able to borrow "+(reduced?"up to ":"the full ")+money(sub)+" in Subsidized Direct Loans."
        : "You may be able to borrow "+(reduced?"up to ":"the full ")+money(sub)+" Subsidized and "+money(unsub)+" Unsubsidized ("+money(tot)+" total).";
    } else {
      concl = "You may be able to borrow "+(reduced?"up to ":"the full ")+money(unsub)+" in Unsubsidized Direct Loans.";
    }
    var pS=sub, pU=unsub, asked=false;
    if(req!==null){
      if(req<=tot){
        pS=Math.min(sub,req); pU=req-pS; asked = req<tot;
        concl += " You asked for "+money(req)+", which fits"+(isUG && !subOnly && req<tot?" ("+money(pS)+" Subsidized + "+money(pU)+" Unsubsidized).":".");
        flags.push({ok:1,t:"Good news: the "+money(req)+" you want fits within your limit"+(req<tot?" of "+money(tot)+".":".")});
      } else {
        concl += " You asked for "+money(req)+", which is "+money(req-tot)+" more than your limit, so the most you could borrow is "+money(tot)+".";
        flags.push("The "+money(req)+" you want is "+money(req-tot)+" more than your limit, so we're showing the most you can borrow.");
      }
    }
    // divide the loan between fall and spring
    var P = pS+pU, split, tf = function(a,b){ return {sub:a, unsub:b}; };
    if(termT) split = lterm==="fall" ? {fall:tf(pS,pU), spring:null} : {fall:null, spring:tf(pS,pU)};
    else if(fallOk && springOk){
      var rawFall = P*fall/credits, fa = Math.min(Math.round(rawFall), halfCap);
      var fs = P ? Math.min(pS, Math.round(fa*pS/P)) : 0;
      split = {fall:tf(fs, fa-fs), spring:tf(pS-fs, pU-(fa-fs))};
      H("How your loan is divided");
      B("Fall: "+money(P)+" × "+F(fall)+" ÷ "+F(credits)+" credits = "+money(rawFall)+(Math.round(rawFall)>halfCap ? ", capped at half the yearly maximum ("+money(halfCap)+")" : ""));
      B("Spring: the rest, "+money(P)+" − "+money(fa)+" = "+money(P-fa));
    }
    else split = fallOk ? {fall:tf(pS,pU), spring:null} : {fall:null, spring:tf(pS,pU)};
    L.push({k:"concl",t:concl});
    var terms = fallOk&&springOk ? "Fall + Spring" : fallOk ? "Fall only" : "Spring only";
    L.push({k:"pkg",label:"Your estimate ("+terms+")",sub:pS,unsub:pU,isUG:isUG,subOnly:subOnly});
    if(!termT){
      if(!fallOk && fall>0) flags.push("Fall ("+F(fall)+" credits) is below half time, so no loan can be paid out for fall.");
      if(!springOk && spring>0) flags.push("Spring ("+F(spring)+" credits) is below half time, so no loan can be paid out for spring.");
    }
    var status = (subOnly?"Subsidized only · ":"") + (finalT ? "Last-semester loan ("+termName+" only)" : singleT ? "One-semester loan ("+termName+" only)" : oneTerm ? oneTerm+" only · "+pct+"% of the yearly limit" : sor ? "Part time · "+pct+"% of the yearly limit" : "Full time · 100% of the yearly limit");
    return {none:false, isUG:isUG, sub:pS, unsub:pU, asked:asked, subOnly:subOnly, status:status, lines:L, flags:flags, reduction:reduction, fullMax:fullMax, termT:termT, split:split};
  }

  // ---- show the estimate ----
  function update(){
    var s = read(); sync(s);
    var msg = ready(s);
    $("rEmpty").hidden = !msg; $("rBody").hidden = !!msg;
    if(msg){ $("rEmpty").textContent = msg; $("mbar").hidden = true; return; }
    var r = compute(s);
    var showSub = r.isUG, showUnsub = !r.subOnly;
    $("rLead").textContent = r.none ? "With these credits, you're not eligible yet" : r.asked ? "You can borrow the amount you asked for" : "You may be able to borrow up to";
    $("rTotal").textContent = money(r.sub+r.unsub);
    $("mTotal").textContent = money(r.sub+r.unsub);
    $("mbar").hidden = false;
    $("rStatus").textContent = r.status;
    var showReduce = !r.none && !r.asked && r.reduction>0;
    $("rReduce").hidden = !showReduce;
    $("rReduce").textContent = showReduce ? "That's "+money(r.reduction)+" less than the full "+(r.termT?"semester":"yearly")+" amount of "+money(r.fullMax)+", because you're taking fewer than full-time credits." : "";
    $("rLoans").hidden = r.none; $("rTerms").hidden = r.none;
    $("rowSub").hidden = !showSub; $("rowUnsub").hidden = !showUnsub; $("rowTot").hidden = !(showSub && showUnsub);
    $("rSub").textContent = money(r.sub); $("rUnsub").textContent = money(r.unsub); $("rSum").textContent = money(r.sub+r.unsub);
    if(!r.none) [["fall","rFall","rFallD"],["spring","rSpring","rSpringD"]].forEach(function(t){
      var x = r.split[t[0]];
      $(t[1]).textContent = money(x ? x.sub+x.unsub : 0);
      $(t[2]).textContent = !x ? "No loan this semester" : !r.isUG ? "Unsubsidized" : r.subOnly ? "Subsidized" : "Subsidized "+money(x.sub)+"\nUnsubsidized "+money(x.unsub);
    });
    $("rNotes").innerHTML = r.flags.map(function(f){ return typeof f==="string" ? "<li>"+esc(f)+"</li>" : '<li class="ok">'+esc(f.t)+"</li>"; }).join("");
    $("sheet").innerHTML = sheetHtml(r.lines);
  }

  function sheetHtml(lines){
    var html="", inList=false, inMeta=false;
    lines.forEach(function(l){
      if(l.k!=="bullet" && inList){ html+="</ul>"; inList=false; }
      if(l.k!=="meta" && inMeta){ html+="</dl>"; inMeta=false; }
      if(l.k==="title") html+='<h3 class="ws-title">'+esc(l.t)+"</h3>";
      else if(l.k==="meta"){ if(!inMeta){ html+='<dl class="meta">'; inMeta=true; } html+="<dt>"+esc(l.label)+"</dt><dd>"+esc(l.t)+"</dd>"; }
      else if(l.k==="head") html+='<h4 class="ws-head">'+esc(l.t)+"</h4>";
      else if(l.k==="bullet"){ if(!inList){ html+="<ul>"; inList=true; } html+='<li class="'+(l.c||"")+'">'+esc(l.t)+"</li>"; }
      else if(l.k==="quick") html+='<p class="quick">'+esc(l.t)+"</p>";
      else if(l.k==="concl") html+='<p class="concl">'+esc(l.t)+"</p>";
      else if(l.k==="pkg"){
        html+='<h4 class="ws-head">'+esc(l.label)+'</h4><table class="pkg"><tbody>'+
          (l.isUG?'<tr><th scope="row">Subsidized</th><td>'+money(l.sub)+"</td></tr>":"")+
          (l.subOnly?"":'<tr><th scope="row">Unsubsidized</th><td>'+money(l.unsub)+"</td></tr>")+
          '<tr class="tot"><th scope="row">Total</th><td>'+money(l.sub+l.unsub)+"</td></tr></tbody></table>";
      }
    });
    if(inList) html+="</ul>";
    if(inMeta) html+="</dl>";
    return html;
  }

  // ---- events ----
  form.addEventListener("submit", function(e){ e.preventDefault(); });
  form.addEventListener("input", update);
  form.addEventListener("change", function(e){
    if(e.target.name==="grade"){ $("unsureBox").hidden = true; $("unsureBtn").setAttribute("aria-expanded","false"); $("earned").value = ""; $("gradeOut").textContent = ""; }
    update();
  });
  $("unsureBtn").addEventListener("click", function(){
    var open = $("unsureBox").hidden;
    $("unsureBox").hidden = !open; this.setAttribute("aria-expanded", String(open));
    if(open) $("earned").focus();
  });
  $("earned").addEventListener("input", function(){
    var g = gradeOf(this.value);
    form.querySelectorAll('input[name="grade"]').forEach(function(el){ el.checked = el.value===g; });
    $("gradeOut").textContent = g ? "With "+numOf(this.value)+" credits, you're a "+GRADE_NAME[g]+" ("+GRADE_YEAR[g]+" student) for loans." : "";
  });
  $("restart").addEventListener("click", function(){
    form.reset(); $("unsureBox").hidden = true; $("unsureBtn").setAttribute("aria-expanded","false"); $("gradeOut").textContent = "";
    update(); window.scrollTo(0, 0);
  });
  $("printBtn").addEventListener("click", function(){
    $("mathBox").open = true;
    var old = document.title;
    document.title = "Direct Loan Estimate 2026-27";
    window.print();
    setTimeout(function(){ document.title = old; }, 1000);
  });
  window.addEventListener("beforeprint", function(){ $("mathBox").open = true; });

  update();
})();
