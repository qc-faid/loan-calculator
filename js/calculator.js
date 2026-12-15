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

  // ---- read all answers from the form ----
  function read(){
    var s = {};
    ["level","dep","grade","gtype","uterm","lterm","gterm"].forEach(function(n){ var e=form.querySelector('input[name="'+n+'"]:checked'); s[n]=e?e.value:null; });
    ["subOnly","singleTerm","finalTerm","ugGrad","none"].forEach(function(n){ s[n]=form.elements[n].checked; });
    ["earned","fall","spring","req"].forEach(function(n){ s[n]=form.elements[n].value; });
    s.gtype = "graduate";
    s.gradeChoice = s.grade;
    if(s.gradeChoice==="unsure") s.grade = gradeOf(s.earned);
    return s;
  }

  // ---- which steps apply ----
  function stepList(s){
    var isUG = s.level!=="grad";
    var a = ["level"];
    if(isUG) a.push("dep","grade");
    a.push("extras");
    a.push("credits");
    a.push("amount","result");
    return a;
  }

  // ---- show or hide the parts of a step that depend on earlier answers ----
  function sync(s){
    var isUG = s.level!=="grad";
    var show = {
      ug: isUG,
      final: !isUG && s.gtype==="graduate",
      singleTerm: isUG && s.singleTerm,
      finalTerm: !isUG && s.gtype==="graduate" && s.finalTerm,
      ugGrad: isUG && s.ugGrad,
      unsure: isUG && s.gradeChoice==="unsure",
    };
    form.querySelectorAll("[data-if]").forEach(function(el){ el.hidden = !show[el.getAttribute("data-if")]; });
    $("gradeOut").textContent = (show.unsure && s.grade && numOf(s.earned)<=400) ? "With "+numOf(s.earned)+" credits, you're a "+GRADE_NAME[s.grade]+" ("+GRADE_YEAR[s.grade]+" student) for loans." : "";
    // an undergrad graduating in Fall only enters Fall credits
    var ugFall = show.ugGrad && s.gterm==="fall";
    var finalT = show.finalTerm, singleT = show.singleTerm, term = finalT ? s.lterm : ugFall ? "fall" : s.uterm;
    var oneSem = finalT || singleT || ugFall;
    $("fallWrap").hidden = oneSem && term==="spring";
    $("springWrap").hidden = oneSem && term==="fall";
    $("credFields").classList.toggle("one", oneSem);
    $("credQ").textContent = oneSem ? "How many credits are you taking in "+(term==="fall"?"Fall":"Spring")+"?" : "How many credits are you taking?";
    $("credHelp").textContent = ugFall
      ? "Fall is your last semester, so your loan is based on your Fall credits out of a full year (24 credits). You need at least 6 credits to get a loan."
      : isUG
      ? (oneSem ? "Full time is 12 credits. You need at least 6 credits to get a loan." : "Full-time enrollment is 12 credits per semester. You must be enrolled in at least 6 credits in a semester to qualify for a loan for that semester. If you do not plan to attend a semester, enter 0 for that semester.")
      : (oneSem ? "Full time is 9 credits. You need at least 4.5 credits to get a loan." : "Full time is 9 credits a semester. You need at least 4.5 credits in a semester to get a loan for it. Enter 0 for a semester you won't attend.");
  }

  // ---- check a step before moving on ----
  function check(step, s){
    if(step==="level" && !s.level) return "Please choose one to continue.";
    if(step==="dep" && !s.dep) return "Please choose one to continue.";
    if(step==="grade"){
      if(!s.gradeChoice) return "Please choose your class level to continue.";
      var n = numOf(s.earned);
      if(s.gradeChoice==="unsure" && (n===null || n>400)){ $("earned").setAttribute("aria-invalid","true"); return "Enter the number of credits you've earned (use 0 if you're just starting)."; }
    }
    if(step==="gtype" && !s.gtype) return "Please choose one to continue.";
    if(step==="extras"){
      var any = s.none || (s.level!=="grad" ? (s.subOnly || s.singleTerm || s.ugGrad) : s.finalTerm);
      if(!any) return "Choose at least one option. If none fit, choose “None of these apply to me.”";
    }
    if(step==="credits"){
      var fields = ["fall","spring"].filter(function(id){ return !$(id+"Wrap").hidden; });
      for(var i=0;i<fields.length;i++){
        var v = numOf(s[fields[i]]);
        if(v===null || v>30){ $(fields[i]).setAttribute("aria-invalid","true"); return "Enter your credits for each semester (use 0 if you won't attend)."; }
        $(fields[i]).removeAttribute("aria-invalid");
      }
    }
    if(step==="amount" && String(s.req).trim()!=="" && numOf(s.req)===null) return "Enter an amount like 5000, or leave it blank.";
    return "";
  }

  // ---- the loan math ----
  function compute(s){
    var isUG = s.level!=="grad";
    var gt = s.gtype || "graduate";
    var finalT = !isUG && gt==="graduate" && s.finalTerm;
    var singleT = isUG && s.singleTerm;
    var termT = finalT || singleT;
    // undergrad graduating in Fall: Fall credits are measured against a full year (24),
    // the whole loan is paid in Fall, and it is not held to half the yearly limit
    var ugFall = isUG && !singleT && s.ugGrad && s.gterm==="fall";
    var lterm = finalT ? s.lterm : s.uterm;
    var subOnly = isUG && s.subOnly;
    var dep = s.dep;
    var indLimits = dep==="ind";
    var fall = numOf(s.fall), spring = numOf(s.spring);
    if(termT){ if(lterm==="fall") spring = 0; else fall = 0; }
    if(ugFall) spring = 0;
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
    // dates are written with an ordinal ending, e.g. "December 14th, 2026"
    var now = new Date(), dd = now.getDate();
    var ord = (dd%100>=11 && dd%100<=13) ? "th" : (["th","st","nd","rd"][dd%10] || "th");
    var dateStr = now.toLocaleDateString("en-US",{month:"long"})+" "+dd+ord+", "+now.getFullYear();
    L.push({k:"title",t:"Direct Loan Estimate"});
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

    // ---- the simple step-by-step worksheet shown under "See how we calculated this" ----
    function sheet(o){
      var S = [{k:"title",t:"Direct Loan Estimate"}];
      S.push({k:"meta",label:"Date",t:dateStr});
      S.push({k:"meta",label:"You are",t:program});
      if(subOnly) S.push({k:"meta",label:"Loan type",t:"Subsidized only"});
      if(req!==null) S.push({k:"meta",label:"You asked for",t:money(req)});
      var n = 0, step = function(h, ps){ S.push({k:"step", n:++n, h:h, ps:ps}); };
      var yearMax = isUG ? (subOnly ? subMax : total) : total;
      var lim = !isUG ? "Unsubsidized "+money(total) : subOnly ? "Subsidized "+money(subMax) : "Subsidized "+money(subMax)+" + Unsubsidized "+money(unsubMax)+" = "+money(total);
      if(termT) step("Your limit for one semester", [{t:"Yearly limit: "+lim}, {t:"One semester is half of that: "+money(yearMax/2)}]);
      else step("Your yearly limit", [{t:lim}]);
      var e = [];
      if(termT){
        e.push({t:termName+": "+F(tc)+" credits. Full time for one semester is "+tft+" credits."});
        e.push({t: tc>=tft ? "You're full time, so you get 100% of your limit." : "You're taking "+F(tc)+" of "+tft+" credits, so you get "+pct+"% of your limit."});
      } else if(ugFall){
        e.push({t:"Fall: "+F(fall)+" credits. Fall is your last semester, so it's measured against a full year of "+ft+" credits."});
        e.push({t: !sor ? "You're taking "+F(fall)+" credits, which is a full year's worth, so you get 100% of your limit." : "You're taking "+F(fall)+" of "+ft+" credits, so you get "+pct+"% of your limit."});
      } else {
        e.push({t:"Fall "+F(fall)+" + Spring "+F(spring)+" = "+F(credits)+" credits. Full time for the year is "+ft+" credits."});
        e.push({t: !sor ? "You're full time, so you get 100% of your limit." : "You're taking "+F(credits)+" of "+ft+" credits, so you get "+pct+"% of your limit."});
      }
      if(!fallOk && fall>0) e.push({t:"Fall is below half time ("+F(half)+" credits), so no loan can be paid for fall.", c:"flag"});
      if(!springOk && spring>0) e.push({t:"Spring is below half time ("+F(half)+" credits), so no loan can be paid for spring.", c:"flag"});
      step("Your enrollment", e);
      if(o.none){ S.push({k:"concl",t:o.msg}); return S; }
      var l = [{t: money(termT ? yearMax/2 : yearMax)+" × "+pct+"% = "+money(o.pre)}];
      if(o.capped) l.push({t:"Your loan can only be paid in one semester, and that can't be more than half the yearly limit, so it's "+money(o.tot)+"."});
      if(req!==null) l.push({t: req<=o.tot ? "You asked for "+money(req)+", which is within your limit." : "You asked for "+money(req)+", which is more than your limit, so your estimate is "+money(o.tot)+"."});
      step("Your loan", l);
      if(o.split && o.split.fall && o.split.spring){
        var a = o.split.fall, b = o.split.spring;
        step("Split equally between semesters", [{t:money(a.sub+a.unsub+b.sub+b.unsub)+" ÷ 2 = Fall "+money(a.sub+a.unsub)+" and Spring "+money(b.sub+b.unsub)}]);
      }
      S.push(o.pkg);
      return S;
    }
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
        return {none:true, isUG:isUG, sub:0, unsub:0, status:"Not eligible with these credits", lines:sheet({none:true, msg:L[L.length-1].t}), flags:flags};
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
        return {none:true, isUG:isUG, sub:0, unsub:0, status:"Not eligible with these credits", lines:sheet({none:true, msg:L[L.length-1].t}), flags:flags};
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

    var preCap = sub+unsub, capped = false;
    // a loan paid in only one semester can't be more than half the yearly maximum
    var halfCap = Math.floor((isUG ? (subOnly ? subMax : total) : total)/2);
    if(!termT && !ugFall && fallOk!==springOk && sub+unsub>halfCap){
      var e0 = sub+unsub, only = fallOk ? "Fall" : "Spring";
      sub = Math.round(sub*halfCap/e0); unsub = halfCap - sub;
      reduced = true; capped = true;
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
      } else {
        concl += " You asked for "+money(req)+", which is "+money(req-tot)+" more than your limit, so the most you could borrow is "+money(tot)+".";
      }
    }
    // divide the loan between fall and spring
    var P = pS+pU, split, tf = function(a,b){ return {sub:a, unsub:b}; };
    if(termT) split = lterm==="fall" ? {fall:tf(pS,pU), spring:null} : {fall:null, spring:tf(pS,pU)};
    else if(fallOk && springOk){
      // equal disbursements: half in fall, half in spring; if it doesn't split evenly, spring gets the extra $1
      var fa = Math.floor(P/2);
      var fs = Math.floor(pS/2);
      split = {fall:tf(fs, fa-fs), spring:tf(pS-fs, pU-(fa-fs))};
      H("How your loan is divided");
      B("Fall: "+money(P)+" ÷ 2 = "+money(fa));
      B("Spring: "+money(P)+" − "+money(fa)+" = "+money(P-fa));
    }
    else split = fallOk ? {fall:tf(pS,pU), spring:null} : {fall:null, spring:tf(pS,pU)};
    L.push({k:"concl",t:concl});
    var terms = fallOk&&springOk ? "Fall + Spring" : fallOk ? "Fall only" : "Spring only";
    L.push({k:"pkg",label:"Your estimate ("+terms+")",sub:pS,unsub:pU,isUG:isUG,subOnly:subOnly});
    if(!termT){
      if(!fallOk && fall>0) flags.push("Fall ("+F(fall)+" credits) is below half time, so no loan can be paid out for fall.");
      if(!springOk && spring>0) flags.push("Spring ("+F(spring)+" credits) is below half time, so no loan can be paid out for spring.");
    }
    var status = (subOnly?"Subsidized only · ":"") + (ugFall ? "Graduating in Fall · "+pct+"% of the yearly limit" : finalT ? "Last-semester loan ("+termName+" only)" : singleT ? "One-semester loan ("+termName+" only)" : oneTerm ? oneTerm+" only · "+pct+"% of the yearly limit" : sor ? "Part time · "+pct+"% of the yearly limit" : "Full time · 100% of the yearly limit");
    return {none:false, isUG:isUG, sub:pS, unsub:pU, asked:asked, req:req, maxTot:tot, subOnly:subOnly, status:status, lines:sheet({pre:preCap, capped:capped, tot:tot, split:split, pkg:L[L.length-1]}), flags:flags, reduction:reduction, fullMax:fullMax, termT:termT, split:split};
  }

  // ---- results screen ----
  function showResult(s){
    var r = compute(s);
    var showSub = r.isUG, showUnsub = !r.subOnly;
    // when the student entered an amount, show it next to the most they can borrow
    var hasReq = !r.none && r.req!==null && r.req!==undefined, fits = hasReq && r.req<=r.maxTot;
    $("rLead").textContent = r.none ? "With these credits, you're not eligible yet" : hasReq ? (fits ? "Yes, you can borrow the amount you asked for" : "You asked for more than your limit. The most you can borrow is") : "You may be able to borrow up to";
    $("rTotal").textContent = money(r.sub+r.unsub);
    $("rStatus").textContent = r.status;
    $("rCmp").hidden = !hasReq;
    $("rVerdict").hidden = !hasReq;
    if(hasReq){
      $("rAsk").textContent = money(r.req);
      $("rMax").textContent = money(r.maxTot);
      $("rVerdict").className = "verdict " + (fits ? "ok" : "over");
      $("rVerdict").textContent = fits
        ? (r.req<r.maxTot ? "Yes. The "+money(r.req)+" you asked for is within your limit. You could borrow up to "+money(r.maxTot-r.req)+" more if you need it." : "Yes. The "+money(r.req)+" you asked for is exactly the most you can borrow.")
        : "The "+money(r.req)+" you asked for is "+money(r.req-r.maxTot)+" more than your limit, so your estimate shows the most you can borrow: "+money(r.maxTot)+".";
    }
    var showReduce = !r.none && r.reduction>0;
    $("rReduce").hidden = !showReduce;
    $("rReduce").textContent = showReduce ? "Your limit of "+money(r.maxTot)+" is "+money(r.reduction)+" less than the full "+(r.termT?"semester":"yearly")+" amount of "+money(r.fullMax)+", because you're taking fewer than full-time credits." : "";
    $("rLoans").hidden = r.none;
    // name the semester when the whole loan is paid in just one of them
    var oneSemName = (!r.none && r.split) ? (r.split.fall && !r.split.spring ? "Fall" : r.split.spring && !r.split.fall ? "Spring" : null) : null;
    var loansBox = $("rLoans"), secH = loansBox.querySelector(".sec-h"), secD = loansBox.querySelector(".sec-d"), totName = $("rowTot").querySelector(".name");
    if(secH) secH.textContent = oneSemName ? "Your loans for the "+oneSemName+" semester" : "Your loans for the school year";
    if(secD) secD.textContent = oneSemName ? "The federal Direct Loans you may be eligible for in the "+oneSemName+" semester." : "The federal Direct Loans you may be eligible for this school year.";
    if(totName) totName.textContent = oneSemName ? "Total for the "+oneSemName+" semester" : "Total for the year";
    $("rTerms").hidden = r.none;
    if(!r.none) [["fall","rFall","rFallD"],["spring","rSpring","rSpringD"]].forEach(function(t){
      var x = r.split[t[0]];
      $(t[1]).textContent = money(x ? x.sub+x.unsub : 0);
      $(t[2]).textContent = !x ? "No loan this semester" : !r.isUG ? "Unsubsidized" : r.subOnly ? "Subsidized" : "Subsidized "+money(x.sub)+"\nUnsubsidized "+money(x.unsub);
      $(t[1]).parentNode.hidden = !x;   // hide the card for a semester with no loan
    });
    if(!r.none){
      var termsBox = $("rTerms").querySelector(".terms-split"), termsD = $("rTerms").querySelector(".sec-d");
      if(termsBox) termsBox.classList.toggle("one", !!oneSemName);
      if(termsD) termsD.textContent = oneSemName ? "Your whole loan would be paid out in the "+oneSemName+" semester." : "Your loan is paid out in parts, one for each semester you're enrolled at least half time. This is how much you'd get each semester.";
    }
    $("rowSub").hidden = !showSub;
    $("rowUnsub").hidden = !showUnsub;
    $("rowTot").hidden = !(showSub && showUnsub);
    $("rSub").textContent = money(r.sub);
    $("rUnsub").textContent = money(r.unsub);
    $("rSum").textContent = money(r.sub+r.unsub);
    $("rNotes").innerHTML = r.flags.map(function(f){ return typeof f==="string" ? "<li>"+esc(f)+"</li>" : '<li class="ok">'+esc(f.t)+"</li>"; }).join("");
    $("sheet").innerHTML = sheetHtml(r.lines);
    $("rAnswers").innerHTML = answers(s).map(function(a){
      return "<div><dt>"+esc(a[0])+"</dt><dd>"+esc(a[1])+'</dd><button type="button" data-go="'+a[2]+'">Change</button></div>';
    }).join("");
  }

  function answers(s){
    var isUG = s.level!=="grad", out = [];
    out.push(["Student type", isUG?"Undergraduate":"Graduate", "level"]);
    if(isUG){ out.push(["FAFSA status", s.dep==="ind"?"Independent":"Dependent", "dep"]); out.push(["Class level", GRADE_NAME[s.grade]+(s.gradeChoice==="unsure" ? " (from "+numOf(s.earned)+" credits)" : ""), "grade"]); }
    var ex = [];
    if(isUG && s.subOnly) ex.push("Subsidized only");
    if(isUG && s.singleTerm) ex.push("One semester ("+(s.uterm==="fall"?"Fall":"Spring")+")");
    if(isUG && s.ugGrad) ex.push("Graduating in "+(s.gterm==="fall"?"Fall":"Spring"));
    if(!isUG && s.gtype==="graduate" && s.finalTerm) ex.push("Last semester ("+(s.lterm==="fall"?"Fall":"Spring")+")");
    out.push(["Special situations", ex.length?ex.join(", "):"None", "extras"]);
    var cr = [];
    if(!$("fallWrap").hidden) cr.push("Fall "+numOf(s.fall));
    if(!$("springWrap").hidden) cr.push("Spring "+numOf(s.spring));
    out.push(["Credits", cr.join(", "), "credits"]);
    out.push(["Amount you want", numOf(s.req)!==null ? money(numOf(s.req)) : "The most I can borrow", "amount"]);
    return out;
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
      else if(l.k==="step") html+='<div class="ws-step"><span class="n">'+l.n+'</span><div><h4>'+esc(l.h)+'</h4>'+l.ps.map(function(p){ return '<p class="'+(p.c||"")+'">'+esc(p.t)+"</p>"; }).join("")+"</div></div>";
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

  // ---- moving between steps ----
  var current = "level";
  function go(step, focus){
    var s = read(); sync(s);
    var list = stepList(s);
    if(list.indexOf(step)<0) step = "level";
    current = step;
    form.querySelectorAll(".step").forEach(function(el){ el.classList.toggle("on", el.getAttribute("data-step")===step); });
    var idx = list.indexOf(step), count = list.length-1;
    $("progText").textContent = step==="result" ? "Your estimate" : "Question "+(idx+1)+" of "+count;
    $("progBar").style.width = (step==="result" ? 100 : Math.round(idx/count*100)) + "%";
    if(step==="result") showResult(s);
    var sec = form.querySelector('.step[data-step="'+step+'"]');
    sec.querySelectorAll(".err").forEach(function(e){ e.textContent=""; });
    if(focus!==false){
      var top = form.getBoundingClientRect().top + window.scrollY - 70;
      if(window.scrollY > top) window.scrollTo(0, Math.max(0, top));
      var h = sec.querySelector("h2"); if(h) h.focus({preventScroll:true});
    }
  }
  function next(){
    var s = read(), err = check(current, s);
    var sec = form.querySelector('.step[data-step="'+current+'"]');
    var box = sec.querySelector(".err");
    if(err){ if(box) box.textContent = err; return; }
    var list = stepList(s);
    go(list[list.indexOf(current)+1]);
  }
  function back(){
    var list = stepList(read());
    go(list[Math.max(0, list.indexOf(current)-1)]);
  }

  // auto-advance when a single-choice answer is tapped or clicked
  var lastPointer = 0;
  form.addEventListener("pointerdown", function(e){ if(e.target.closest(".choices.single")) lastPointer = Date.now(); });
  form.addEventListener("change", function(e){
    var t = e.target;
    if(t.name==="none" && t.checked) ["subOnly","singleTerm","finalTerm","ugGrad"].forEach(function(n){ form.elements[n].checked = false; });
    // "one semester" and "graduating" can't both be chosen
    if(t.name==="singleTerm" && t.checked) form.elements.ugGrad.checked = false;
    if(t.name==="ugGrad" && t.checked) form.elements.singleTerm.checked = false;
    else if(t.type==="checkbox" && t.name!=="none" && t.checked) form.elements.none.checked = false;
    var s = read(); sync(s);
    var err = form.querySelector(".step.on .err"); if(err) err.textContent = "";
    if(t.name==="grade" && t.value==="unsure") setTimeout(function(){ $("earned").focus(); }, 50);
    if(e.target.type==="radio" && e.target.value!=="unsure" && e.target.closest(".choices.single") && Date.now()-lastPointer<1500){
      setTimeout(next, 260);
    }
  });
  form.addEventListener("input", function(e){ if(e.target.type==="number"){ e.target.removeAttribute("aria-invalid"); if(e.target.id==="earned") sync(read()); } });
  form.addEventListener("submit", function(e){ e.preventDefault(); });
  form.addEventListener("keydown", function(e){ if(e.key==="Enter" && e.target.type==="number"){ e.preventDefault(); next(); } });
  form.addEventListener("click", function(e){
    var t = e.target.closest("button"); if(!t) return;
    if(t.classList.contains("next")) next();
    else if(t.classList.contains("back")) back();
    else if(t.hasAttribute("data-go")) go(t.getAttribute("data-go"));
  });
  $("restart").addEventListener("click", function(){
    form.reset();
    go("level");
  });
  $("printBtn").addEventListener("click", function(){
    $("mathBox").open = true;
    var old = document.title;
    document.title = "Federal Direct Loan Estimate:";
    window.print();
    setTimeout(function(){ document.title = old; }, 1000);
  });
  // Printouts always include the calculation plus "How this estimate works" and "Important information".
  var printOpen = [];
  window.addEventListener("beforeprint", function(){
    $("mathBox").open = true;
    printOpen = [].map.call(document.querySelectorAll(".info details, .ans-box"), function(d){ var was = d.open; d.open = true; return [d, was]; });
  });
  window.addEventListener("afterprint", function(){
    printOpen.forEach(function(p){ p[0].open = p[1]; });
    printOpen = [];
  });

  go("level", false);
})();
