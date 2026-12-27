function Zy(r,e){for(var i=0;i<e.length;i++){const s=e[i];if(typeof s!="string"&&!Array.isArray(s)){for(const l in s)if(l!=="default"&&!(l in r)){const c=Object.getOwnPropertyDescriptor(s,l);c&&Object.defineProperty(r,l,c.get?c:{enumerable:!0,get:()=>s[l]})}}}return Object.freeze(Object.defineProperty(r,Symbol.toStringTag,{value:"Module"}))}(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))s(l);new MutationObserver(l=>{for(const c of l)if(c.type==="childList")for(const f of c.addedNodes)f.tagName==="LINK"&&f.rel==="modulepreload"&&s(f)}).observe(document,{childList:!0,subtree:!0});function i(l){const c={};return l.integrity&&(c.integrity=l.integrity),l.referrerPolicy&&(c.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?c.credentials="include":l.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function s(l){if(l.ep)return;l.ep=!0;const c=i(l);fetch(l.href,c)}})();function Qy(r){return r&&r.__esModule&&Object.prototype.hasOwnProperty.call(r,"default")?r.default:r}var Rd={exports:{}},Go={};var v_;function Jy(){if(v_)return Go;v_=1;var r=Symbol.for("react.transitional.element"),e=Symbol.for("react.fragment");function i(s,l,c){var f=null;if(c!==void 0&&(f=""+c),l.key!==void 0&&(f=""+l.key),"key"in l){c={};for(var p in l)p!=="key"&&(c[p]=l[p])}else c=l;return l=c.ref,{$$typeof:r,type:s,key:f,ref:l!==void 0?l:null,props:c}}return Go.Fragment=e,Go.jsx=i,Go.jsxs=i,Go}var x_;function $y(){return x_||(x_=1,Rd.exports=Jy()),Rd.exports}var A=$y(),wd={exports:{}},ht={};var S_;function eM(){if(S_)return ht;S_=1;var r=Symbol.for("react.transitional.element"),e=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),c=Symbol.for("react.consumer"),f=Symbol.for("react.context"),p=Symbol.for("react.forward_ref"),m=Symbol.for("react.suspense"),h=Symbol.for("react.memo"),_=Symbol.for("react.lazy"),v=Symbol.for("react.activity"),g=Symbol.iterator;function x(U){return U===null||typeof U!="object"?null:(U=g&&U[g]||U["@@iterator"],typeof U=="function"?U:null)}var M={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},R=Object.assign,y={};function S(U,J,he){this.props=U,this.context=J,this.refs=y,this.updater=he||M}S.prototype.isReactComponent={},S.prototype.setState=function(U,J){if(typeof U!="object"&&typeof U!="function"&&U!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,U,J,"setState")},S.prototype.forceUpdate=function(U){this.updater.enqueueForceUpdate(this,U,"forceUpdate")};function O(){}O.prototype=S.prototype;function D(U,J,he){this.props=U,this.context=J,this.refs=y,this.updater=he||M}var w=D.prototype=new O;w.constructor=D,R(w,S.prototype),w.isPureReactComponent=!0;var P=Array.isArray;function N(){}var I={H:null,A:null,T:null,S:null},E=Object.prototype.hasOwnProperty;function F(U,J,he){var be=he.ref;return{$$typeof:r,type:U,key:J,ref:be!==void 0?be:null,props:he}}function G(U,J){return F(U.type,J,U.props)}function X(U){return typeof U=="object"&&U!==null&&U.$$typeof===r}function Q(U){var J={"=":"=0",":":"=2"};return"$"+U.replace(/[=:]/g,function(he){return J[he]})}var se=/\/+/g;function k(U,J){return typeof U=="object"&&U!==null&&U.key!=null?Q(""+U.key):J.toString(36)}function W(U){switch(U.status){case"fulfilled":return U.value;case"rejected":throw U.reason;default:switch(typeof U.status=="string"?U.then(N,N):(U.status="pending",U.then(function(J){U.status==="pending"&&(U.status="fulfilled",U.value=J)},function(J){U.status==="pending"&&(U.status="rejected",U.reason=J)})),U.status){case"fulfilled":return U.value;case"rejected":throw U.reason}}throw U}function B(U,J,he,be,Re){var Oe=typeof U;(Oe==="undefined"||Oe==="boolean")&&(U=null);var ne=!1;if(U===null)ne=!0;else switch(Oe){case"bigint":case"string":case"number":ne=!0;break;case"object":switch(U.$$typeof){case r:case e:ne=!0;break;case _:return ne=U._init,B(ne(U._payload),J,he,be,Re)}}if(ne)return Re=Re(U),ne=be===""?"."+k(U,0):be,P(Re)?(he="",ne!=null&&(he=ne.replace(se,"$&/")+"/"),B(Re,J,he,"",function(nt){return nt})):Re!=null&&(X(Re)&&(Re=G(Re,he+(Re.key==null||U&&U.key===Re.key?"":(""+Re.key).replace(se,"$&/")+"/")+ne)),J.push(Re)),1;ne=0;var ve=be===""?".":be+":";if(P(U))for(var Ce=0;Ce<U.length;Ce++)be=U[Ce],Oe=ve+k(be,Ce),ne+=B(be,J,he,Oe,Re);else if(Ce=x(U),typeof Ce=="function")for(U=Ce.call(U),Ce=0;!(be=U.next()).done;)be=be.value,Oe=ve+k(be,Ce++),ne+=B(be,J,he,Oe,Re);else if(Oe==="object"){if(typeof U.then=="function")return B(W(U),J,he,be,Re);throw J=String(U),Error("Objects are not valid as a React child (found: "+(J==="[object Object]"?"object with keys {"+Object.keys(U).join(", ")+"}":J)+"). If you meant to render a collection of children, use an array instead.")}return ne}function H(U,J,he){if(U==null)return U;var be=[],Re=0;return B(U,be,"","",function(Oe){return J.call(he,Oe,Re++)}),be}function le(U){if(U._status===-1){var J=U._result;J=J(),J.then(function(he){(U._status===0||U._status===-1)&&(U._status=1,U._result=he)},function(he){(U._status===0||U._status===-1)&&(U._status=2,U._result=he)}),U._status===-1&&(U._status=0,U._result=J)}if(U._status===1)return U._result.default;throw U._result}var te=typeof reportError=="function"?reportError:function(U){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var J=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof U=="object"&&U!==null&&typeof U.message=="string"?String(U.message):String(U),error:U});if(!window.dispatchEvent(J))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",U);return}console.error(U)},ie={map:H,forEach:function(U,J,he){H(U,function(){J.apply(this,arguments)},he)},count:function(U){var J=0;return H(U,function(){J++}),J},toArray:function(U){return H(U,function(J){return J})||[]},only:function(U){if(!X(U))throw Error("React.Children.only expected to receive a single React element child.");return U}};return ht.Activity=v,ht.Children=ie,ht.Component=S,ht.Fragment=i,ht.Profiler=l,ht.PureComponent=D,ht.StrictMode=s,ht.Suspense=m,ht.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=I,ht.__COMPILER_RUNTIME={__proto__:null,c:function(U){return I.H.useMemoCache(U)}},ht.cache=function(U){return function(){return U.apply(null,arguments)}},ht.cacheSignal=function(){return null},ht.cloneElement=function(U,J,he){if(U==null)throw Error("The argument must be a React element, but you passed "+U+".");var be=R({},U.props),Re=U.key;if(J!=null)for(Oe in J.key!==void 0&&(Re=""+J.key),J)!E.call(J,Oe)||Oe==="key"||Oe==="__self"||Oe==="__source"||Oe==="ref"&&J.ref===void 0||(be[Oe]=J[Oe]);var Oe=arguments.length-2;if(Oe===1)be.children=he;else if(1<Oe){for(var ne=Array(Oe),ve=0;ve<Oe;ve++)ne[ve]=arguments[ve+2];be.children=ne}return F(U.type,Re,be)},ht.createContext=function(U){return U={$$typeof:f,_currentValue:U,_currentValue2:U,_threadCount:0,Provider:null,Consumer:null},U.Provider=U,U.Consumer={$$typeof:c,_context:U},U},ht.createElement=function(U,J,he){var be,Re={},Oe=null;if(J!=null)for(be in J.key!==void 0&&(Oe=""+J.key),J)E.call(J,be)&&be!=="key"&&be!=="__self"&&be!=="__source"&&(Re[be]=J[be]);var ne=arguments.length-2;if(ne===1)Re.children=he;else if(1<ne){for(var ve=Array(ne),Ce=0;Ce<ne;Ce++)ve[Ce]=arguments[Ce+2];Re.children=ve}if(U&&U.defaultProps)for(be in ne=U.defaultProps,ne)Re[be]===void 0&&(Re[be]=ne[be]);return F(U,Oe,Re)},ht.createRef=function(){return{current:null}},ht.forwardRef=function(U){return{$$typeof:p,render:U}},ht.isValidElement=X,ht.lazy=function(U){return{$$typeof:_,_payload:{_status:-1,_result:U},_init:le}},ht.memo=function(U,J){return{$$typeof:h,type:U,compare:J===void 0?null:J}},ht.startTransition=function(U){var J=I.T,he={};I.T=he;try{var be=U(),Re=I.S;Re!==null&&Re(he,be),typeof be=="object"&&be!==null&&typeof be.then=="function"&&be.then(N,te)}catch(Oe){te(Oe)}finally{J!==null&&he.types!==null&&(J.types=he.types),I.T=J}},ht.unstable_useCacheRefresh=function(){return I.H.useCacheRefresh()},ht.use=function(U){return I.H.use(U)},ht.useActionState=function(U,J,he){return I.H.useActionState(U,J,he)},ht.useCallback=function(U,J){return I.H.useCallback(U,J)},ht.useContext=function(U){return I.H.useContext(U)},ht.useDebugValue=function(){},ht.useDeferredValue=function(U,J){return I.H.useDeferredValue(U,J)},ht.useEffect=function(U,J){return I.H.useEffect(U,J)},ht.useEffectEvent=function(U){return I.H.useEffectEvent(U)},ht.useId=function(){return I.H.useId()},ht.useImperativeHandle=function(U,J,he){return I.H.useImperativeHandle(U,J,he)},ht.useInsertionEffect=function(U,J){return I.H.useInsertionEffect(U,J)},ht.useLayoutEffect=function(U,J){return I.H.useLayoutEffect(U,J)},ht.useMemo=function(U,J){return I.H.useMemo(U,J)},ht.useOptimistic=function(U,J){return I.H.useOptimistic(U,J)},ht.useReducer=function(U,J,he){return I.H.useReducer(U,J,he)},ht.useRef=function(U){return I.H.useRef(U)},ht.useState=function(U){return I.H.useState(U)},ht.useSyncExternalStore=function(U,J,he){return I.H.useSyncExternalStore(U,J,he)},ht.useTransition=function(){return I.H.useTransition()},ht.version="19.2.1",ht}var y_;function pu(){return y_||(y_=1,wd.exports=eM()),wd.exports}var et=pu();const tM=Qy(et),nM=Zy({__proto__:null,default:tM},[et]);var Cd={exports:{}},Xo={},Nd={exports:{}},Dd={};var M_;function iM(){return M_||(M_=1,(function(r){function e(B,H){var le=B.length;B.push(H);e:for(;0<le;){var te=le-1>>>1,ie=B[te];if(0<l(ie,H))B[te]=H,B[le]=ie,le=te;else break e}}function i(B){return B.length===0?null:B[0]}function s(B){if(B.length===0)return null;var H=B[0],le=B.pop();if(le!==H){B[0]=le;e:for(var te=0,ie=B.length,U=ie>>>1;te<U;){var J=2*(te+1)-1,he=B[J],be=J+1,Re=B[be];if(0>l(he,le))be<ie&&0>l(Re,he)?(B[te]=Re,B[be]=le,te=be):(B[te]=he,B[J]=le,te=J);else if(be<ie&&0>l(Re,le))B[te]=Re,B[be]=le,te=be;else break e}}return H}function l(B,H){var le=B.sortIndex-H.sortIndex;return le!==0?le:B.id-H.id}if(r.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var c=performance;r.unstable_now=function(){return c.now()}}else{var f=Date,p=f.now();r.unstable_now=function(){return f.now()-p}}var m=[],h=[],_=1,v=null,g=3,x=!1,M=!1,R=!1,y=!1,S=typeof setTimeout=="function"?setTimeout:null,O=typeof clearTimeout=="function"?clearTimeout:null,D=typeof setImmediate<"u"?setImmediate:null;function w(B){for(var H=i(h);H!==null;){if(H.callback===null)s(h);else if(H.startTime<=B)s(h),H.sortIndex=H.expirationTime,e(m,H);else break;H=i(h)}}function P(B){if(R=!1,w(B),!M)if(i(m)!==null)M=!0,N||(N=!0,Q());else{var H=i(h);H!==null&&W(P,H.startTime-B)}}var N=!1,I=-1,E=5,F=-1;function G(){return y?!0:!(r.unstable_now()-F<E)}function X(){if(y=!1,N){var B=r.unstable_now();F=B;var H=!0;try{e:{M=!1,R&&(R=!1,O(I),I=-1),x=!0;var le=g;try{t:{for(w(B),v=i(m);v!==null&&!(v.expirationTime>B&&G());){var te=v.callback;if(typeof te=="function"){v.callback=null,g=v.priorityLevel;var ie=te(v.expirationTime<=B);if(B=r.unstable_now(),typeof ie=="function"){v.callback=ie,w(B),H=!0;break t}v===i(m)&&s(m),w(B)}else s(m);v=i(m)}if(v!==null)H=!0;else{var U=i(h);U!==null&&W(P,U.startTime-B),H=!1}}break e}finally{v=null,g=le,x=!1}H=void 0}}finally{H?Q():N=!1}}}var Q;if(typeof D=="function")Q=function(){D(X)};else if(typeof MessageChannel<"u"){var se=new MessageChannel,k=se.port2;se.port1.onmessage=X,Q=function(){k.postMessage(null)}}else Q=function(){S(X,0)};function W(B,H){I=S(function(){B(r.unstable_now())},H)}r.unstable_IdlePriority=5,r.unstable_ImmediatePriority=1,r.unstable_LowPriority=4,r.unstable_NormalPriority=3,r.unstable_Profiling=null,r.unstable_UserBlockingPriority=2,r.unstable_cancelCallback=function(B){B.callback=null},r.unstable_forceFrameRate=function(B){0>B||125<B?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):E=0<B?Math.floor(1e3/B):5},r.unstable_getCurrentPriorityLevel=function(){return g},r.unstable_next=function(B){switch(g){case 1:case 2:case 3:var H=3;break;default:H=g}var le=g;g=H;try{return B()}finally{g=le}},r.unstable_requestPaint=function(){y=!0},r.unstable_runWithPriority=function(B,H){switch(B){case 1:case 2:case 3:case 4:case 5:break;default:B=3}var le=g;g=B;try{return H()}finally{g=le}},r.unstable_scheduleCallback=function(B,H,le){var te=r.unstable_now();switch(typeof le=="object"&&le!==null?(le=le.delay,le=typeof le=="number"&&0<le?te+le:te):le=te,B){case 1:var ie=-1;break;case 2:ie=250;break;case 5:ie=1073741823;break;case 4:ie=1e4;break;default:ie=5e3}return ie=le+ie,B={id:_++,callback:H,priorityLevel:B,startTime:le,expirationTime:ie,sortIndex:-1},le>te?(B.sortIndex=le,e(h,B),i(m)===null&&B===i(h)&&(R?(O(I),I=-1):R=!0,W(P,le-te))):(B.sortIndex=ie,e(m,B),M||x||(M=!0,N||(N=!0,Q()))),B},r.unstable_shouldYield=G,r.unstable_wrapCallback=function(B){var H=g;return function(){var le=g;g=H;try{return B.apply(this,arguments)}finally{g=le}}}})(Dd)),Dd}var b_;function aM(){return b_||(b_=1,Nd.exports=iM()),Nd.exports}var Ld={exports:{}},In={};var E_;function sM(){if(E_)return In;E_=1;var r=pu();function e(m){var h="https://react.dev/errors/"+m;if(1<arguments.length){h+="?args[]="+encodeURIComponent(arguments[1]);for(var _=2;_<arguments.length;_++)h+="&args[]="+encodeURIComponent(arguments[_])}return"Minified React error #"+m+"; visit "+h+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var s={d:{f:i,r:function(){throw Error(e(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal");function c(m,h,_){var v=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:v==null?null:""+v,children:m,containerInfo:h,implementation:_}}var f=r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function p(m,h){if(m==="font")return"";if(typeof h=="string")return h==="use-credentials"?h:""}return In.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=s,In.createPortal=function(m,h){var _=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!h||h.nodeType!==1&&h.nodeType!==9&&h.nodeType!==11)throw Error(e(299));return c(m,h,null,_)},In.flushSync=function(m){var h=f.T,_=s.p;try{if(f.T=null,s.p=2,m)return m()}finally{f.T=h,s.p=_,s.d.f()}},In.preconnect=function(m,h){typeof m=="string"&&(h?(h=h.crossOrigin,h=typeof h=="string"?h==="use-credentials"?h:"":void 0):h=null,s.d.C(m,h))},In.prefetchDNS=function(m){typeof m=="string"&&s.d.D(m)},In.preinit=function(m,h){if(typeof m=="string"&&h&&typeof h.as=="string"){var _=h.as,v=p(_,h.crossOrigin),g=typeof h.integrity=="string"?h.integrity:void 0,x=typeof h.fetchPriority=="string"?h.fetchPriority:void 0;_==="style"?s.d.S(m,typeof h.precedence=="string"?h.precedence:void 0,{crossOrigin:v,integrity:g,fetchPriority:x}):_==="script"&&s.d.X(m,{crossOrigin:v,integrity:g,fetchPriority:x,nonce:typeof h.nonce=="string"?h.nonce:void 0})}},In.preinitModule=function(m,h){if(typeof m=="string")if(typeof h=="object"&&h!==null){if(h.as==null||h.as==="script"){var _=p(h.as,h.crossOrigin);s.d.M(m,{crossOrigin:_,integrity:typeof h.integrity=="string"?h.integrity:void 0,nonce:typeof h.nonce=="string"?h.nonce:void 0})}}else h==null&&s.d.M(m)},In.preload=function(m,h){if(typeof m=="string"&&typeof h=="object"&&h!==null&&typeof h.as=="string"){var _=h.as,v=p(_,h.crossOrigin);s.d.L(m,_,{crossOrigin:v,integrity:typeof h.integrity=="string"?h.integrity:void 0,nonce:typeof h.nonce=="string"?h.nonce:void 0,type:typeof h.type=="string"?h.type:void 0,fetchPriority:typeof h.fetchPriority=="string"?h.fetchPriority:void 0,referrerPolicy:typeof h.referrerPolicy=="string"?h.referrerPolicy:void 0,imageSrcSet:typeof h.imageSrcSet=="string"?h.imageSrcSet:void 0,imageSizes:typeof h.imageSizes=="string"?h.imageSizes:void 0,media:typeof h.media=="string"?h.media:void 0})}},In.preloadModule=function(m,h){if(typeof m=="string")if(h){var _=p(h.as,h.crossOrigin);s.d.m(m,{as:typeof h.as=="string"&&h.as!=="script"?h.as:void 0,crossOrigin:_,integrity:typeof h.integrity=="string"?h.integrity:void 0})}else s.d.m(m)},In.requestFormReset=function(m){s.d.r(m)},In.unstable_batchedUpdates=function(m,h){return m(h)},In.useFormState=function(m,h,_){return f.H.useFormState(m,h,_)},In.useFormStatus=function(){return f.H.useHostTransitionStatus()},In.version="19.2.1",In}var T_;function rM(){if(T_)return Ld.exports;T_=1;function r(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(r)}catch(e){console.error(e)}}return r(),Ld.exports=sM(),Ld.exports}var A_;function oM(){if(A_)return Xo;A_=1;var r=aM(),e=pu(),i=rM();function s(t){var n="https://react.dev/errors/"+t;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+t+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function c(t){var n=t,a=t;if(t.alternate)for(;n.return;)n=n.return;else{t=n;do n=t,(n.flags&4098)!==0&&(a=n.return),t=n.return;while(t)}return n.tag===3?a:null}function f(t){if(t.tag===13){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function p(t){if(t.tag===31){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function m(t){if(c(t)!==t)throw Error(s(188))}function h(t){var n=t.alternate;if(!n){if(n=c(t),n===null)throw Error(s(188));return n!==t?null:t}for(var a=t,o=n;;){var u=a.return;if(u===null)break;var d=u.alternate;if(d===null){if(o=u.return,o!==null){a=o;continue}break}if(u.child===d.child){for(d=u.child;d;){if(d===a)return m(u),t;if(d===o)return m(u),n;d=d.sibling}throw Error(s(188))}if(a.return!==o.return)a=u,o=d;else{for(var b=!1,L=u.child;L;){if(L===a){b=!0,a=u,o=d;break}if(L===o){b=!0,o=u,a=d;break}L=L.sibling}if(!b){for(L=d.child;L;){if(L===a){b=!0,a=d,o=u;break}if(L===o){b=!0,o=d,a=u;break}L=L.sibling}if(!b)throw Error(s(189))}}if(a.alternate!==o)throw Error(s(190))}if(a.tag!==3)throw Error(s(188));return a.stateNode.current===a?t:n}function _(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t;for(t=t.child;t!==null;){if(n=_(t),n!==null)return n;t=t.sibling}return null}var v=Object.assign,g=Symbol.for("react.element"),x=Symbol.for("react.transitional.element"),M=Symbol.for("react.portal"),R=Symbol.for("react.fragment"),y=Symbol.for("react.strict_mode"),S=Symbol.for("react.profiler"),O=Symbol.for("react.consumer"),D=Symbol.for("react.context"),w=Symbol.for("react.forward_ref"),P=Symbol.for("react.suspense"),N=Symbol.for("react.suspense_list"),I=Symbol.for("react.memo"),E=Symbol.for("react.lazy"),F=Symbol.for("react.activity"),G=Symbol.for("react.memo_cache_sentinel"),X=Symbol.iterator;function Q(t){return t===null||typeof t!="object"?null:(t=X&&t[X]||t["@@iterator"],typeof t=="function"?t:null)}var se=Symbol.for("react.client.reference");function k(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===se?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case R:return"Fragment";case S:return"Profiler";case y:return"StrictMode";case P:return"Suspense";case N:return"SuspenseList";case F:return"Activity"}if(typeof t=="object")switch(t.$$typeof){case M:return"Portal";case D:return t.displayName||"Context";case O:return(t._context.displayName||"Context")+".Consumer";case w:var n=t.render;return t=t.displayName,t||(t=n.displayName||n.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case I:return n=t.displayName||null,n!==null?n:k(t.type)||"Memo";case E:n=t._payload,t=t._init;try{return k(t(n))}catch{}}return null}var W=Array.isArray,B=e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,H=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,le={pending:!1,data:null,method:null,action:null},te=[],ie=-1;function U(t){return{current:t}}function J(t){0>ie||(t.current=te[ie],te[ie]=null,ie--)}function he(t,n){ie++,te[ie]=t.current,t.current=n}var be=U(null),Re=U(null),Oe=U(null),ne=U(null);function ve(t,n){switch(he(Oe,n),he(Re,t),he(be,null),n.nodeType){case 9:case 11:t=(t=n.documentElement)&&(t=t.namespaceURI)?k0(t):0;break;default:if(t=n.tagName,n=n.namespaceURI)n=k0(n),t=V0(n,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}J(be),he(be,t)}function Ce(){J(be),J(Re),J(Oe)}function nt(t){t.memoizedState!==null&&he(ne,t);var n=be.current,a=V0(n,t.type);n!==a&&(he(Re,t),he(be,a))}function Se(t){Re.current===t&&(J(be),J(Re)),ne.current===t&&(J(ne),zo._currentValue=le)}var Ge,_t;function Je(t){if(Ge===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);Ge=n&&n[1]||"",_t=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Ge+t+_t}var rt=!1;function xt(t,n){if(!t||rt)return"";rt=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var o={DetermineComponentFrameRoot:function(){try{if(n){var Te=function(){throw Error()};if(Object.defineProperty(Te.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(Te,[])}catch(_e){var de=_e}Reflect.construct(t,[],Te)}else{try{Te.call()}catch(_e){de=_e}t.call(Te.prototype)}}else{try{throw Error()}catch(_e){de=_e}(Te=t())&&typeof Te.catch=="function"&&Te.catch(function(){})}}catch(_e){if(_e&&de&&typeof _e.stack=="string")return[_e.stack,de.stack]}return[null,null]}};o.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(o.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(o.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var d=o.DetermineComponentFrameRoot(),b=d[0],L=d[1];if(b&&L){var V=b.split(`
`),fe=L.split(`
`);for(u=o=0;o<V.length&&!V[o].includes("DetermineComponentFrameRoot");)o++;for(;u<fe.length&&!fe[u].includes("DetermineComponentFrameRoot");)u++;if(o===V.length||u===fe.length)for(o=V.length-1,u=fe.length-1;1<=o&&0<=u&&V[o]!==fe[u];)u--;for(;1<=o&&0<=u;o--,u--)if(V[o]!==fe[u]){if(o!==1||u!==1)do if(o--,u--,0>u||V[o]!==fe[u]){var ye=`
`+V[o].replace(" at new "," at ");return t.displayName&&ye.includes("<anonymous>")&&(ye=ye.replace("<anonymous>",t.displayName)),ye}while(1<=o&&0<=u);break}}}finally{rt=!1,Error.prepareStackTrace=a}return(a=t?t.displayName||t.name:"")?Je(a):""}function lt(t,n){switch(t.tag){case 26:case 27:case 5:return Je(t.type);case 16:return Je("Lazy");case 13:return t.child!==n&&n!==null?Je("Suspense Fallback"):Je("Suspense");case 19:return Je("SuspenseList");case 0:case 15:return xt(t.type,!1);case 11:return xt(t.type.render,!1);case 1:return xt(t.type,!0);case 31:return Je("Activity");default:return""}}function ot(t){try{var n="",a=null;do n+=lt(t,a),a=t,t=t.return;while(t);return n}catch(o){return`
Error generating stack: `+o.message+`
`+o.stack}}var Pt=Object.prototype.hasOwnProperty,Zt=r.unstable_scheduleCallback,ze=r.unstable_cancelCallback,dt=r.unstable_shouldYield,q=r.unstable_requestPaint,Et=r.unstable_now,wt=r.unstable_getCurrentPriorityLevel,z=r.unstable_ImmediatePriority,T=r.unstable_UserBlockingPriority,$=r.unstable_NormalPriority,ce=r.unstable_LowPriority,me=r.unstable_IdlePriority,we=r.log,Le=r.unstable_setDisableYieldValue,ge=null,Z=null;function Me(t){if(typeof we=="function"&&Le(t),Z&&typeof Z.setStrictMode=="function")try{Z.setStrictMode(ge,t)}catch{}}var Pe=Math.clz32?Math.clz32:Ke,Ue=Math.log,De=Math.LN2;function Ke(t){return t>>>=0,t===0?32:31-(Ue(t)/De|0)|0}var it=256,ut=262144,K=4194304;function Ne(t){var n=t&42;if(n!==0)return n;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&261888;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function xe(t,n,a){var o=t.pendingLanes;if(o===0)return 0;var u=0,d=t.suspendedLanes,b=t.pingedLanes;t=t.warmLanes;var L=o&134217727;return L!==0?(o=L&~d,o!==0?u=Ne(o):(b&=L,b!==0?u=Ne(b):a||(a=L&~t,a!==0&&(u=Ne(a))))):(L=o&~d,L!==0?u=Ne(L):b!==0?u=Ne(b):a||(a=o&~t,a!==0&&(u=Ne(a)))),u===0?0:n!==0&&n!==u&&(n&d)===0&&(d=u&-u,a=n&-n,d>=a||d===32&&(a&4194048)!==0)?n:u}function Ie(t,n){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&n)===0}function He(t,n){switch(t){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Ae(){var t=K;return K<<=1,(K&62914560)===0&&(K=4194304),t}function $e(t){for(var n=[],a=0;31>a;a++)n.push(t);return n}function je(t,n){t.pendingLanes|=n,n!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function Vt(t,n,a,o,u,d){var b=t.pendingLanes;t.pendingLanes=a,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=a,t.entangledLanes&=a,t.errorRecoveryDisabledLanes&=a,t.shellSuspendCounter=0;var L=t.entanglements,V=t.expirationTimes,fe=t.hiddenUpdates;for(a=b&~a;0<a;){var ye=31-Pe(a),Te=1<<ye;L[ye]=0,V[ye]=-1;var de=fe[ye];if(de!==null)for(fe[ye]=null,ye=0;ye<de.length;ye++){var _e=de[ye];_e!==null&&(_e.lane&=-536870913)}a&=~Te}o!==0&&Ut(t,o,0),d!==0&&u===0&&t.tag!==0&&(t.suspendedLanes|=d&~(b&~n))}function Ut(t,n,a){t.pendingLanes|=n,t.suspendedLanes&=~n;var o=31-Pe(n);t.entangledLanes|=n,t.entanglements[o]=t.entanglements[o]|1073741824|a&261930}function Pn(t,n){var a=t.entangledLanes|=n;for(t=t.entanglements;a;){var o=31-Pe(a),u=1<<o;u&n|t[o]&n&&(t[o]|=n),a&=~u}}function ri(t,n){var a=n&-n;return a=(a&42)!==0?1:Qr(a),(a&(t.suspendedLanes|n))!==0?0:a}function Qr(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function Jr(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function $r(){var t=H.p;return t!==0?t:(t=window.event,t===void 0?32:f_(t.type))}function Ys(t,n){var a=H.p;try{return H.p=t,n()}finally{H.p=a}}var Xi=Math.random().toString(36).slice(2),dn="__reactFiber$"+Xi,wn="__reactProps$"+Xi,Zn="__reactContainer$"+Xi,hs="__reactEvents$"+Xi,dl="__reactListeners$"+Xi,hl="__reactHandles$"+Xi,ps="__reactResources$"+Xi,Ua="__reactMarker$"+Xi;function Oa(t){delete t[dn],delete t[wn],delete t[hs],delete t[dl],delete t[hl]}function ra(t){var n=t[dn];if(n)return n;for(var a=t.parentNode;a;){if(n=a[Zn]||a[dn]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(t=K0(t);t!==null;){if(a=t[dn])return a;t=K0(t)}return n}t=a,a=t.parentNode}return null}function oa(t){if(t=t[dn]||t[Zn]){var n=t.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return t}return null}function ms(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t.stateNode;throw Error(s(33))}function Pa(t){var n=t[ps];return n||(n=t[ps]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function hn(t){t[Ua]=!0}var pl=new Set,eo={};function C(t,n){Y(t,n),Y(t+"Capture",n)}function Y(t,n){for(eo[t]=n,t=0;t<n.length;t++)pl.add(n[t])}var pe=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),re={},oe={};function ke(t){return Pt.call(oe,t)?!0:Pt.call(re,t)?!1:pe.test(t)?oe[t]=!0:(re[t]=!0,!1)}function qe(t,n,a){if(ke(n))if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":t.removeAttribute(n);return;case"boolean":var o=n.toLowerCase().slice(0,5);if(o!=="data-"&&o!=="aria-"){t.removeAttribute(n);return}}t.setAttribute(n,""+a)}}function Fe(t,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttribute(n,""+a)}}function Xe(t,n,a,o){if(o===null)t.removeAttribute(a);else{switch(typeof o){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(a);return}t.setAttributeNS(n,a,""+o)}}function We(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function mt(t){var n=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function bt(t,n,a){var o=Object.getOwnPropertyDescriptor(t.constructor.prototype,n);if(!t.hasOwnProperty(n)&&typeof o<"u"&&typeof o.get=="function"&&typeof o.set=="function"){var u=o.get,d=o.set;return Object.defineProperty(t,n,{configurable:!0,get:function(){return u.call(this)},set:function(b){a=""+b,d.call(this,b)}}),Object.defineProperty(t,n,{enumerable:o.enumerable}),{getValue:function(){return a},setValue:function(b){a=""+b},stopTracking:function(){t._valueTracker=null,delete t[n]}}}}function Ze(t){if(!t._valueTracker){var n=mt(t)?"checked":"value";t._valueTracker=bt(t,n,""+t[n])}}function It(t){if(!t)return!1;var n=t._valueTracker;if(!n)return!0;var a=n.getValue(),o="";return t&&(o=mt(t)?t.checked?"true":"false":t.value),t=o,t!==a?(n.setValue(t),!0):!1}function $t(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}var Qt=/[\n"\\]/g;function St(t){return t.replace(Qt,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function pn(t,n,a,o,u,d,b,L){t.name="",b!=null&&typeof b!="function"&&typeof b!="symbol"&&typeof b!="boolean"?t.type=b:t.removeAttribute("type"),n!=null?b==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+We(n)):t.value!==""+We(n)&&(t.value=""+We(n)):b!=="submit"&&b!=="reset"||t.removeAttribute("value"),n!=null?Sn(t,b,We(n)):a!=null?Sn(t,b,We(a)):o!=null&&t.removeAttribute("value"),u==null&&d!=null&&(t.defaultChecked=!!d),u!=null&&(t.checked=u&&typeof u!="function"&&typeof u!="symbol"),L!=null&&typeof L!="function"&&typeof L!="symbol"&&typeof L!="boolean"?t.name=""+We(L):t.removeAttribute("name")}function Ye(t,n,a,o,u,d,b,L){if(d!=null&&typeof d!="function"&&typeof d!="symbol"&&typeof d!="boolean"&&(t.type=d),n!=null||a!=null){if(!(d!=="submit"&&d!=="reset"||n!=null)){Ze(t);return}a=a!=null?""+We(a):"",n=n!=null?""+We(n):a,L||n===t.value||(t.value=n),t.defaultValue=n}o=o??u,o=typeof o!="function"&&typeof o!="symbol"&&!!o,t.checked=L?t.checked:!!o,t.defaultChecked=!!o,b!=null&&typeof b!="function"&&typeof b!="symbol"&&typeof b!="boolean"&&(t.name=b),Ze(t)}function Sn(t,n,a){n==="number"&&$t(t.ownerDocument)===t||t.defaultValue===""+a||(t.defaultValue=""+a)}function yt(t,n,a,o){if(t=t.options,n){n={};for(var u=0;u<a.length;u++)n["$"+a[u]]=!0;for(a=0;a<t.length;a++)u=n.hasOwnProperty("$"+t[a].value),t[a].selected!==u&&(t[a].selected=u),u&&o&&(t[a].defaultSelected=!0)}else{for(a=""+We(a),n=null,u=0;u<t.length;u++){if(t[u].value===a){t[u].selected=!0,o&&(t[u].defaultSelected=!0);return}n!==null||t[u].disabled||(n=t[u])}n!==null&&(n.selected=!0)}}function Vn(t,n,a){if(n!=null&&(n=""+We(n),n!==t.value&&(t.value=n),a==null)){t.defaultValue!==n&&(t.defaultValue=n);return}t.defaultValue=a!=null?""+We(a):""}function oi(t,n,a,o){if(n==null){if(o!=null){if(a!=null)throw Error(s(92));if(W(o)){if(1<o.length)throw Error(s(93));o=o[0]}a=o}a==null&&(a=""),n=a}a=We(n),t.defaultValue=a,o=t.textContent,o===a&&o!==""&&o!==null&&(t.value=o),Ze(t)}function Gn(t,n){if(n){var a=t.firstChild;if(a&&a===t.lastChild&&a.nodeType===3){a.nodeValue=n;return}}t.textContent=n}var Ia=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Ht(t,n,a){var o=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?o?t.setProperty(n,""):n==="float"?t.cssFloat="":t[n]="":o?t.setProperty(n,a):typeof a!="number"||a===0||Ia.has(n)?n==="float"?t.cssFloat=a:t[n]=(""+a).trim():t[n]=a+"px"}function nn(t,n,a){if(n!=null&&typeof n!="object")throw Error(s(62));if(t=t.style,a!=null){for(var o in a)!a.hasOwnProperty(o)||n!=null&&n.hasOwnProperty(o)||(o.indexOf("--")===0?t.setProperty(o,""):o==="float"?t.cssFloat="":t[o]="");for(var u in n)o=n[u],n.hasOwnProperty(u)&&a[u]!==o&&Ht(t,u,o)}else for(var d in n)n.hasOwnProperty(d)&&Ht(t,d,n[d])}function vi(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var qt=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),Wi=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Di(t){return Wi.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function xi(){}var bu=null;function Eu(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var js=null,Ks=null;function Hp(t){var n=oa(t);if(n&&(t=n.stateNode)){var a=t[wn]||null;e:switch(t=n.stateNode,n.type){case"input":if(pn(t,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=t;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+St(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var o=a[n];if(o!==t&&o.form===t.form){var u=o[wn]||null;if(!u)throw Error(s(90));pn(o,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(n=0;n<a.length;n++)o=a[n],o.form===t.form&&It(o)}break e;case"textarea":Vn(t,a.value,a.defaultValue);break e;case"select":n=a.value,n!=null&&yt(t,!!a.multiple,n,!1)}}}var Tu=!1;function kp(t,n,a){if(Tu)return t(n,a);Tu=!0;try{var o=t(n);return o}finally{if(Tu=!1,(js!==null||Ks!==null)&&(tc(),js&&(n=js,t=Ks,Ks=js=null,Hp(n),t)))for(n=0;n<t.length;n++)Hp(t[n])}}function to(t,n){var a=t.stateNode;if(a===null)return null;var o=a[wn]||null;if(o===null)return null;a=o[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(o=!o.disabled)||(t=t.type,o=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!o;break e;default:t=!1}if(t)return null;if(a&&typeof a!="function")throw Error(s(231,n,typeof a));return a}var la=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Au=!1;if(la)try{var no={};Object.defineProperty(no,"passive",{get:function(){Au=!0}}),window.addEventListener("test",no,no),window.removeEventListener("test",no,no)}catch{Au=!1}var Fa=null,Ru=null,ml=null;function Vp(){if(ml)return ml;var t,n=Ru,a=n.length,o,u="value"in Fa?Fa.value:Fa.textContent,d=u.length;for(t=0;t<a&&n[t]===u[t];t++);var b=a-t;for(o=1;o<=b&&n[a-o]===u[d-o];o++);return ml=u.slice(t,1<o?1-o:void 0)}function gl(t){var n=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&n===13&&(t=13)):t=n,t===10&&(t=13),32<=t||t===13?t:0}function _l(){return!0}function Gp(){return!1}function Qn(t){function n(a,o,u,d,b){this._reactName=a,this._targetInst=u,this.type=o,this.nativeEvent=d,this.target=b,this.currentTarget=null;for(var L in t)t.hasOwnProperty(L)&&(a=t[L],this[L]=a?a(d):d[L]);return this.isDefaultPrevented=(d.defaultPrevented!=null?d.defaultPrevented:d.returnValue===!1)?_l:Gp,this.isPropagationStopped=Gp,this}return v(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=_l)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=_l)},persist:function(){},isPersistent:_l}),n}var gs={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},vl=Qn(gs),io=v({},gs,{view:0,detail:0}),jx=Qn(io),wu,Cu,ao,xl=v({},io,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Du,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==ao&&(ao&&t.type==="mousemove"?(wu=t.screenX-ao.screenX,Cu=t.screenY-ao.screenY):Cu=wu=0,ao=t),wu)},movementY:function(t){return"movementY"in t?t.movementY:Cu}}),Xp=Qn(xl),Kx=v({},xl,{dataTransfer:0}),Zx=Qn(Kx),Qx=v({},io,{relatedTarget:0}),Nu=Qn(Qx),Jx=v({},gs,{animationName:0,elapsedTime:0,pseudoElement:0}),$x=Qn(Jx),eS=v({},gs,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),tS=Qn(eS),nS=v({},gs,{data:0}),Wp=Qn(nS),iS={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},aS={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},sS={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function rS(t){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(t):(t=sS[t])?!!n[t]:!1}function Du(){return rS}var oS=v({},io,{key:function(t){if(t.key){var n=iS[t.key]||t.key;if(n!=="Unidentified")return n}return t.type==="keypress"?(t=gl(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?aS[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Du,charCode:function(t){return t.type==="keypress"?gl(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?gl(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),lS=Qn(oS),cS=v({},xl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),qp=Qn(cS),uS=v({},io,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Du}),fS=Qn(uS),dS=v({},gs,{propertyName:0,elapsedTime:0,pseudoElement:0}),hS=Qn(dS),pS=v({},xl,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),mS=Qn(pS),gS=v({},gs,{newState:0,oldState:0}),_S=Qn(gS),vS=[9,13,27,32],Lu=la&&"CompositionEvent"in window,so=null;la&&"documentMode"in document&&(so=document.documentMode);var xS=la&&"TextEvent"in window&&!so,Yp=la&&(!Lu||so&&8<so&&11>=so),jp=" ",Kp=!1;function Zp(t,n){switch(t){case"keyup":return vS.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Qp(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var Zs=!1;function SS(t,n){switch(t){case"compositionend":return Qp(n);case"keypress":return n.which!==32?null:(Kp=!0,jp);case"textInput":return t=n.data,t===jp&&Kp?null:t;default:return null}}function yS(t,n){if(Zs)return t==="compositionend"||!Lu&&Zp(t,n)?(t=Vp(),ml=Ru=Fa=null,Zs=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Yp&&n.locale!=="ko"?null:n.data;default:return null}}var MS={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Jp(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n==="input"?!!MS[t.type]:n==="textarea"}function $p(t,n,a,o){js?Ks?Ks.push(o):Ks=[o]:js=o,n=lc(n,"onChange"),0<n.length&&(a=new vl("onChange","change",null,a,o),t.push({event:a,listeners:n}))}var ro=null,oo=null;function bS(t){P0(t,0)}function Sl(t){var n=ms(t);if(It(n))return t}function em(t,n){if(t==="change")return n}var tm=!1;if(la){var Uu;if(la){var Ou="oninput"in document;if(!Ou){var nm=document.createElement("div");nm.setAttribute("oninput","return;"),Ou=typeof nm.oninput=="function"}Uu=Ou}else Uu=!1;tm=Uu&&(!document.documentMode||9<document.documentMode)}function im(){ro&&(ro.detachEvent("onpropertychange",am),oo=ro=null)}function am(t){if(t.propertyName==="value"&&Sl(oo)){var n=[];$p(n,oo,t,Eu(t)),kp(bS,n)}}function ES(t,n,a){t==="focusin"?(im(),ro=n,oo=a,ro.attachEvent("onpropertychange",am)):t==="focusout"&&im()}function TS(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return Sl(oo)}function AS(t,n){if(t==="click")return Sl(n)}function RS(t,n){if(t==="input"||t==="change")return Sl(n)}function wS(t,n){return t===n&&(t!==0||1/t===1/n)||t!==t&&n!==n}var li=typeof Object.is=="function"?Object.is:wS;function lo(t,n){if(li(t,n))return!0;if(typeof t!="object"||t===null||typeof n!="object"||n===null)return!1;var a=Object.keys(t),o=Object.keys(n);if(a.length!==o.length)return!1;for(o=0;o<a.length;o++){var u=a[o];if(!Pt.call(n,u)||!li(t[u],n[u]))return!1}return!0}function sm(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function rm(t,n){var a=sm(t);t=0;for(var o;a;){if(a.nodeType===3){if(o=t+a.textContent.length,t<=n&&o>=n)return{node:a,offset:n-t};t=o}e:{for(;a;){if(a.nextSibling){a=a.nextSibling;break e}a=a.parentNode}a=void 0}a=sm(a)}}function om(t,n){return t&&n?t===n?!0:t&&t.nodeType===3?!1:n&&n.nodeType===3?om(t,n.parentNode):"contains"in t?t.contains(n):t.compareDocumentPosition?!!(t.compareDocumentPosition(n)&16):!1:!1}function lm(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var n=$t(t.document);n instanceof t.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)t=n.contentWindow;else break;n=$t(t.document)}return n}function Pu(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n&&(n==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||n==="textarea"||t.contentEditable==="true")}var CS=la&&"documentMode"in document&&11>=document.documentMode,Qs=null,Iu=null,co=null,Fu=!1;function cm(t,n,a){var o=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;Fu||Qs==null||Qs!==$t(o)||(o=Qs,"selectionStart"in o&&Pu(o)?o={start:o.selectionStart,end:o.selectionEnd}:(o=(o.ownerDocument&&o.ownerDocument.defaultView||window).getSelection(),o={anchorNode:o.anchorNode,anchorOffset:o.anchorOffset,focusNode:o.focusNode,focusOffset:o.focusOffset}),co&&lo(co,o)||(co=o,o=lc(Iu,"onSelect"),0<o.length&&(n=new vl("onSelect","select",null,n,a),t.push({event:n,listeners:o}),n.target=Qs)))}function _s(t,n){var a={};return a[t.toLowerCase()]=n.toLowerCase(),a["Webkit"+t]="webkit"+n,a["Moz"+t]="moz"+n,a}var Js={animationend:_s("Animation","AnimationEnd"),animationiteration:_s("Animation","AnimationIteration"),animationstart:_s("Animation","AnimationStart"),transitionrun:_s("Transition","TransitionRun"),transitionstart:_s("Transition","TransitionStart"),transitioncancel:_s("Transition","TransitionCancel"),transitionend:_s("Transition","TransitionEnd")},Bu={},um={};la&&(um=document.createElement("div").style,"AnimationEvent"in window||(delete Js.animationend.animation,delete Js.animationiteration.animation,delete Js.animationstart.animation),"TransitionEvent"in window||delete Js.transitionend.transition);function vs(t){if(Bu[t])return Bu[t];if(!Js[t])return t;var n=Js[t],a;for(a in n)if(n.hasOwnProperty(a)&&a in um)return Bu[t]=n[a];return t}var fm=vs("animationend"),dm=vs("animationiteration"),hm=vs("animationstart"),NS=vs("transitionrun"),DS=vs("transitionstart"),LS=vs("transitioncancel"),pm=vs("transitionend"),mm=new Map,zu="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");zu.push("scrollEnd");function Li(t,n){mm.set(t,n),C(n,[t])}var yl=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},Si=[],$s=0,Hu=0;function Ml(){for(var t=$s,n=Hu=$s=0;n<t;){var a=Si[n];Si[n++]=null;var o=Si[n];Si[n++]=null;var u=Si[n];Si[n++]=null;var d=Si[n];if(Si[n++]=null,o!==null&&u!==null){var b=o.pending;b===null?u.next=u:(u.next=b.next,b.next=u),o.pending=u}d!==0&&gm(a,u,d)}}function bl(t,n,a,o){Si[$s++]=t,Si[$s++]=n,Si[$s++]=a,Si[$s++]=o,Hu|=o,t.lanes|=o,t=t.alternate,t!==null&&(t.lanes|=o)}function ku(t,n,a,o){return bl(t,n,a,o),El(t)}function xs(t,n){return bl(t,null,null,n),El(t)}function gm(t,n,a){t.lanes|=a;var o=t.alternate;o!==null&&(o.lanes|=a);for(var u=!1,d=t.return;d!==null;)d.childLanes|=a,o=d.alternate,o!==null&&(o.childLanes|=a),d.tag===22&&(t=d.stateNode,t===null||t._visibility&1||(u=!0)),t=d,d=d.return;return t.tag===3?(d=t.stateNode,u&&n!==null&&(u=31-Pe(a),t=d.hiddenUpdates,o=t[u],o===null?t[u]=[n]:o.push(n),n.lane=a|536870912),d):null}function El(t){if(50<Lo)throw Lo=0,Qf=null,Error(s(185));for(var n=t.return;n!==null;)t=n,n=t.return;return t.tag===3?t.stateNode:null}var er={};function US(t,n,a,o){this.tag=t,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=o,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function ci(t,n,a,o){return new US(t,n,a,o)}function Vu(t){return t=t.prototype,!(!t||!t.isReactComponent)}function ca(t,n){var a=t.alternate;return a===null?(a=ci(t.tag,n,t.key,t.mode),a.elementType=t.elementType,a.type=t.type,a.stateNode=t.stateNode,a.alternate=t,t.alternate=a):(a.pendingProps=n,a.type=t.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=t.flags&65011712,a.childLanes=t.childLanes,a.lanes=t.lanes,a.child=t.child,a.memoizedProps=t.memoizedProps,a.memoizedState=t.memoizedState,a.updateQueue=t.updateQueue,n=t.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=t.sibling,a.index=t.index,a.ref=t.ref,a.refCleanup=t.refCleanup,a}function _m(t,n){t.flags&=65011714;var a=t.alternate;return a===null?(t.childLanes=0,t.lanes=n,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=a.childLanes,t.lanes=a.lanes,t.child=a.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=a.memoizedProps,t.memoizedState=a.memoizedState,t.updateQueue=a.updateQueue,t.type=a.type,n=a.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),t}function Tl(t,n,a,o,u,d){var b=0;if(o=t,typeof t=="function")Vu(t)&&(b=1);else if(typeof t=="string")b=By(t,a,be.current)?26:t==="html"||t==="head"||t==="body"?27:5;else e:switch(t){case F:return t=ci(31,a,n,u),t.elementType=F,t.lanes=d,t;case R:return Ss(a.children,u,d,n);case y:b=8,u|=24;break;case S:return t=ci(12,a,n,u|2),t.elementType=S,t.lanes=d,t;case P:return t=ci(13,a,n,u),t.elementType=P,t.lanes=d,t;case N:return t=ci(19,a,n,u),t.elementType=N,t.lanes=d,t;default:if(typeof t=="object"&&t!==null)switch(t.$$typeof){case D:b=10;break e;case O:b=9;break e;case w:b=11;break e;case I:b=14;break e;case E:b=16,o=null;break e}b=29,a=Error(s(130,t===null?"null":typeof t,"")),o=null}return n=ci(b,a,n,u),n.elementType=t,n.type=o,n.lanes=d,n}function Ss(t,n,a,o){return t=ci(7,t,o,n),t.lanes=a,t}function Gu(t,n,a){return t=ci(6,t,null,n),t.lanes=a,t}function vm(t){var n=ci(18,null,null,0);return n.stateNode=t,n}function Xu(t,n,a){return n=ci(4,t.children!==null?t.children:[],t.key,n),n.lanes=a,n.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},n}var xm=new WeakMap;function yi(t,n){if(typeof t=="object"&&t!==null){var a=xm.get(t);return a!==void 0?a:(n={value:t,source:n,stack:ot(n)},xm.set(t,n),n)}return{value:t,source:n,stack:ot(n)}}var tr=[],nr=0,Al=null,uo=0,Mi=[],bi=0,Ba=null,qi=1,Yi="";function ua(t,n){tr[nr++]=uo,tr[nr++]=Al,Al=t,uo=n}function Sm(t,n,a){Mi[bi++]=qi,Mi[bi++]=Yi,Mi[bi++]=Ba,Ba=t;var o=qi;t=Yi;var u=32-Pe(o)-1;o&=~(1<<u),a+=1;var d=32-Pe(n)+u;if(30<d){var b=u-u%5;d=(o&(1<<b)-1).toString(32),o>>=b,u-=b,qi=1<<32-Pe(n)+u|a<<u|o,Yi=d+t}else qi=1<<d|a<<u|o,Yi=t}function Wu(t){t.return!==null&&(ua(t,1),Sm(t,1,0))}function qu(t){for(;t===Al;)Al=tr[--nr],tr[nr]=null,uo=tr[--nr],tr[nr]=null;for(;t===Ba;)Ba=Mi[--bi],Mi[bi]=null,Yi=Mi[--bi],Mi[bi]=null,qi=Mi[--bi],Mi[bi]=null}function ym(t,n){Mi[bi++]=qi,Mi[bi++]=Yi,Mi[bi++]=Ba,qi=n.id,Yi=n.overflow,Ba=t}var Cn=null,en=null,Ot=!1,za=null,Ei=!1,Yu=Error(s(519));function Ha(t){var n=Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw fo(yi(n,t)),Yu}function Mm(t){var n=t.stateNode,a=t.type,o=t.memoizedProps;switch(n[dn]=t,n[wn]=o,a){case"dialog":At("cancel",n),At("close",n);break;case"iframe":case"object":case"embed":At("load",n);break;case"video":case"audio":for(a=0;a<Oo.length;a++)At(Oo[a],n);break;case"source":At("error",n);break;case"img":case"image":case"link":At("error",n),At("load",n);break;case"details":At("toggle",n);break;case"input":At("invalid",n),Ye(n,o.value,o.defaultValue,o.checked,o.defaultChecked,o.type,o.name,!0);break;case"select":At("invalid",n);break;case"textarea":At("invalid",n),oi(n,o.value,o.defaultValue,o.children)}a=o.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||o.suppressHydrationWarning===!0||z0(n.textContent,a)?(o.popover!=null&&(At("beforetoggle",n),At("toggle",n)),o.onScroll!=null&&At("scroll",n),o.onScrollEnd!=null&&At("scrollend",n),o.onClick!=null&&(n.onclick=xi),n=!0):n=!1,n||Ha(t,!0)}function bm(t){for(Cn=t.return;Cn;)switch(Cn.tag){case 5:case 31:case 13:Ei=!1;return;case 27:case 3:Ei=!0;return;default:Cn=Cn.return}}function ir(t){if(t!==Cn)return!1;if(!Ot)return bm(t),Ot=!0,!1;var n=t.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=t.type,a=!(a!=="form"&&a!=="button")||dd(t.type,t.memoizedProps)),a=!a),a&&en&&Ha(t),bm(t),n===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));en=j0(t)}else if(n===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));en=j0(t)}else n===27?(n=en,es(t.type)?(t=_d,_d=null,en=t):en=n):en=Cn?Ai(t.stateNode.nextSibling):null;return!0}function ys(){en=Cn=null,Ot=!1}function ju(){var t=za;return t!==null&&(ti===null?ti=t:ti.push.apply(ti,t),za=null),t}function fo(t){za===null?za=[t]:za.push(t)}var Ku=U(null),Ms=null,fa=null;function ka(t,n,a){he(Ku,n._currentValue),n._currentValue=a}function da(t){t._currentValue=Ku.current,J(Ku)}function Zu(t,n,a){for(;t!==null;){var o=t.alternate;if((t.childLanes&n)!==n?(t.childLanes|=n,o!==null&&(o.childLanes|=n)):o!==null&&(o.childLanes&n)!==n&&(o.childLanes|=n),t===a)break;t=t.return}}function Qu(t,n,a,o){var u=t.child;for(u!==null&&(u.return=t);u!==null;){var d=u.dependencies;if(d!==null){var b=u.child;d=d.firstContext;e:for(;d!==null;){var L=d;d=u;for(var V=0;V<n.length;V++)if(L.context===n[V]){d.lanes|=a,L=d.alternate,L!==null&&(L.lanes|=a),Zu(d.return,a,t),o||(b=null);break e}d=L.next}}else if(u.tag===18){if(b=u.return,b===null)throw Error(s(341));b.lanes|=a,d=b.alternate,d!==null&&(d.lanes|=a),Zu(b,a,t),b=null}else b=u.child;if(b!==null)b.return=u;else for(b=u;b!==null;){if(b===t){b=null;break}if(u=b.sibling,u!==null){u.return=b.return,b=u;break}b=b.return}u=b}}function ar(t,n,a,o){t=null;for(var u=n,d=!1;u!==null;){if(!d){if((u.flags&524288)!==0)d=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var b=u.alternate;if(b===null)throw Error(s(387));if(b=b.memoizedProps,b!==null){var L=u.type;li(u.pendingProps.value,b.value)||(t!==null?t.push(L):t=[L])}}else if(u===ne.current){if(b=u.alternate,b===null)throw Error(s(387));b.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(t!==null?t.push(zo):t=[zo])}u=u.return}t!==null&&Qu(n,t,a,o),n.flags|=262144}function Rl(t){for(t=t.firstContext;t!==null;){if(!li(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function bs(t){Ms=t,fa=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function Nn(t){return Em(Ms,t)}function wl(t,n){return Ms===null&&bs(t),Em(t,n)}function Em(t,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},fa===null){if(t===null)throw Error(s(308));fa=n,t.dependencies={lanes:0,firstContext:n},t.flags|=524288}else fa=fa.next=n;return a}var OS=typeof AbortController<"u"?AbortController:function(){var t=[],n=this.signal={aborted:!1,addEventListener:function(a,o){t.push(o)}};this.abort=function(){n.aborted=!0,t.forEach(function(a){return a()})}},PS=r.unstable_scheduleCallback,IS=r.unstable_NormalPriority,mn={$$typeof:D,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function Ju(){return{controller:new OS,data:new Map,refCount:0}}function ho(t){t.refCount--,t.refCount===0&&PS(IS,function(){t.controller.abort()})}var po=null,$u=0,sr=0,rr=null;function FS(t,n){if(po===null){var a=po=[];$u=0,sr=id(),rr={status:"pending",value:void 0,then:function(o){a.push(o)}}}return $u++,n.then(Tm,Tm),n}function Tm(){if(--$u===0&&po!==null){rr!==null&&(rr.status="fulfilled");var t=po;po=null,sr=0,rr=null;for(var n=0;n<t.length;n++)(0,t[n])()}}function BS(t,n){var a=[],o={status:"pending",value:null,reason:null,then:function(u){a.push(u)}};return t.then(function(){o.status="fulfilled",o.value=n;for(var u=0;u<a.length;u++)(0,a[u])(n)},function(u){for(o.status="rejected",o.reason=u,u=0;u<a.length;u++)(0,a[u])(void 0)}),o}var Am=B.S;B.S=function(t,n){c0=Et(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&FS(t,n),Am!==null&&Am(t,n)};var Es=U(null);function ef(){var t=Es.current;return t!==null?t:Jt.pooledCache}function Cl(t,n){n===null?he(Es,Es.current):he(Es,n.pool)}function Rm(){var t=ef();return t===null?null:{parent:mn._currentValue,pool:t}}var or=Error(s(460)),tf=Error(s(474)),Nl=Error(s(542)),Dl={then:function(){}};function wm(t){return t=t.status,t==="fulfilled"||t==="rejected"}function Cm(t,n,a){switch(a=t[a],a===void 0?t.push(n):a!==n&&(n.then(xi,xi),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Dm(t),t;default:if(typeof n.status=="string")n.then(xi,xi);else{if(t=Jt,t!==null&&100<t.shellSuspendCounter)throw Error(s(482));t=n,t.status="pending",t.then(function(o){if(n.status==="pending"){var u=n;u.status="fulfilled",u.value=o}},function(o){if(n.status==="pending"){var u=n;u.status="rejected",u.reason=o}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Dm(t),t}throw As=n,or}}function Ts(t){try{var n=t._init;return n(t._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(As=a,or):a}}var As=null;function Nm(){if(As===null)throw Error(s(459));var t=As;return As=null,t}function Dm(t){if(t===or||t===Nl)throw Error(s(483))}var lr=null,mo=0;function Ll(t){var n=mo;return mo+=1,lr===null&&(lr=[]),Cm(lr,t,n)}function go(t,n){n=n.props.ref,t.ref=n!==void 0?n:null}function Ul(t,n){throw n.$$typeof===g?Error(s(525)):(t=Object.prototype.toString.call(n),Error(s(31,t==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":t)))}function Lm(t){function n(ee,j){if(t){var ue=ee.deletions;ue===null?(ee.deletions=[j],ee.flags|=16):ue.push(j)}}function a(ee,j){if(!t)return null;for(;j!==null;)n(ee,j),j=j.sibling;return null}function o(ee){for(var j=new Map;ee!==null;)ee.key!==null?j.set(ee.key,ee):j.set(ee.index,ee),ee=ee.sibling;return j}function u(ee,j){return ee=ca(ee,j),ee.index=0,ee.sibling=null,ee}function d(ee,j,ue){return ee.index=ue,t?(ue=ee.alternate,ue!==null?(ue=ue.index,ue<j?(ee.flags|=67108866,j):ue):(ee.flags|=67108866,j)):(ee.flags|=1048576,j)}function b(ee){return t&&ee.alternate===null&&(ee.flags|=67108866),ee}function L(ee,j,ue,Ee){return j===null||j.tag!==6?(j=Gu(ue,ee.mode,Ee),j.return=ee,j):(j=u(j,ue),j.return=ee,j)}function V(ee,j,ue,Ee){var at=ue.type;return at===R?ye(ee,j,ue.props.children,Ee,ue.key):j!==null&&(j.elementType===at||typeof at=="object"&&at!==null&&at.$$typeof===E&&Ts(at)===j.type)?(j=u(j,ue.props),go(j,ue),j.return=ee,j):(j=Tl(ue.type,ue.key,ue.props,null,ee.mode,Ee),go(j,ue),j.return=ee,j)}function fe(ee,j,ue,Ee){return j===null||j.tag!==4||j.stateNode.containerInfo!==ue.containerInfo||j.stateNode.implementation!==ue.implementation?(j=Xu(ue,ee.mode,Ee),j.return=ee,j):(j=u(j,ue.children||[]),j.return=ee,j)}function ye(ee,j,ue,Ee,at){return j===null||j.tag!==7?(j=Ss(ue,ee.mode,Ee,at),j.return=ee,j):(j=u(j,ue),j.return=ee,j)}function Te(ee,j,ue){if(typeof j=="string"&&j!==""||typeof j=="number"||typeof j=="bigint")return j=Gu(""+j,ee.mode,ue),j.return=ee,j;if(typeof j=="object"&&j!==null){switch(j.$$typeof){case x:return ue=Tl(j.type,j.key,j.props,null,ee.mode,ue),go(ue,j),ue.return=ee,ue;case M:return j=Xu(j,ee.mode,ue),j.return=ee,j;case E:return j=Ts(j),Te(ee,j,ue)}if(W(j)||Q(j))return j=Ss(j,ee.mode,ue,null),j.return=ee,j;if(typeof j.then=="function")return Te(ee,Ll(j),ue);if(j.$$typeof===D)return Te(ee,wl(ee,j),ue);Ul(ee,j)}return null}function de(ee,j,ue,Ee){var at=j!==null?j.key:null;if(typeof ue=="string"&&ue!==""||typeof ue=="number"||typeof ue=="bigint")return at!==null?null:L(ee,j,""+ue,Ee);if(typeof ue=="object"&&ue!==null){switch(ue.$$typeof){case x:return ue.key===at?V(ee,j,ue,Ee):null;case M:return ue.key===at?fe(ee,j,ue,Ee):null;case E:return ue=Ts(ue),de(ee,j,ue,Ee)}if(W(ue)||Q(ue))return at!==null?null:ye(ee,j,ue,Ee,null);if(typeof ue.then=="function")return de(ee,j,Ll(ue),Ee);if(ue.$$typeof===D)return de(ee,j,wl(ee,ue),Ee);Ul(ee,ue)}return null}function _e(ee,j,ue,Ee,at){if(typeof Ee=="string"&&Ee!==""||typeof Ee=="number"||typeof Ee=="bigint")return ee=ee.get(ue)||null,L(j,ee,""+Ee,at);if(typeof Ee=="object"&&Ee!==null){switch(Ee.$$typeof){case x:return ee=ee.get(Ee.key===null?ue:Ee.key)||null,V(j,ee,Ee,at);case M:return ee=ee.get(Ee.key===null?ue:Ee.key)||null,fe(j,ee,Ee,at);case E:return Ee=Ts(Ee),_e(ee,j,ue,Ee,at)}if(W(Ee)||Q(Ee))return ee=ee.get(ue)||null,ye(j,ee,Ee,at,null);if(typeof Ee.then=="function")return _e(ee,j,ue,Ll(Ee),at);if(Ee.$$typeof===D)return _e(ee,j,ue,wl(j,Ee),at);Ul(j,Ee)}return null}function Qe(ee,j,ue,Ee){for(var at=null,Ft=null,tt=j,vt=j=0,Nt=null;tt!==null&&vt<ue.length;vt++){tt.index>vt?(Nt=tt,tt=null):Nt=tt.sibling;var Bt=de(ee,tt,ue[vt],Ee);if(Bt===null){tt===null&&(tt=Nt);break}t&&tt&&Bt.alternate===null&&n(ee,tt),j=d(Bt,j,vt),Ft===null?at=Bt:Ft.sibling=Bt,Ft=Bt,tt=Nt}if(vt===ue.length)return a(ee,tt),Ot&&ua(ee,vt),at;if(tt===null){for(;vt<ue.length;vt++)tt=Te(ee,ue[vt],Ee),tt!==null&&(j=d(tt,j,vt),Ft===null?at=tt:Ft.sibling=tt,Ft=tt);return Ot&&ua(ee,vt),at}for(tt=o(tt);vt<ue.length;vt++)Nt=_e(tt,ee,vt,ue[vt],Ee),Nt!==null&&(t&&Nt.alternate!==null&&tt.delete(Nt.key===null?vt:Nt.key),j=d(Nt,j,vt),Ft===null?at=Nt:Ft.sibling=Nt,Ft=Nt);return t&&tt.forEach(function(ss){return n(ee,ss)}),Ot&&ua(ee,vt),at}function ct(ee,j,ue,Ee){if(ue==null)throw Error(s(151));for(var at=null,Ft=null,tt=j,vt=j=0,Nt=null,Bt=ue.next();tt!==null&&!Bt.done;vt++,Bt=ue.next()){tt.index>vt?(Nt=tt,tt=null):Nt=tt.sibling;var ss=de(ee,tt,Bt.value,Ee);if(ss===null){tt===null&&(tt=Nt);break}t&&tt&&ss.alternate===null&&n(ee,tt),j=d(ss,j,vt),Ft===null?at=ss:Ft.sibling=ss,Ft=ss,tt=Nt}if(Bt.done)return a(ee,tt),Ot&&ua(ee,vt),at;if(tt===null){for(;!Bt.done;vt++,Bt=ue.next())Bt=Te(ee,Bt.value,Ee),Bt!==null&&(j=d(Bt,j,vt),Ft===null?at=Bt:Ft.sibling=Bt,Ft=Bt);return Ot&&ua(ee,vt),at}for(tt=o(tt);!Bt.done;vt++,Bt=ue.next())Bt=_e(tt,ee,vt,Bt.value,Ee),Bt!==null&&(t&&Bt.alternate!==null&&tt.delete(Bt.key===null?vt:Bt.key),j=d(Bt,j,vt),Ft===null?at=Bt:Ft.sibling=Bt,Ft=Bt);return t&&tt.forEach(function(Ky){return n(ee,Ky)}),Ot&&ua(ee,vt),at}function Kt(ee,j,ue,Ee){if(typeof ue=="object"&&ue!==null&&ue.type===R&&ue.key===null&&(ue=ue.props.children),typeof ue=="object"&&ue!==null){switch(ue.$$typeof){case x:e:{for(var at=ue.key;j!==null;){if(j.key===at){if(at=ue.type,at===R){if(j.tag===7){a(ee,j.sibling),Ee=u(j,ue.props.children),Ee.return=ee,ee=Ee;break e}}else if(j.elementType===at||typeof at=="object"&&at!==null&&at.$$typeof===E&&Ts(at)===j.type){a(ee,j.sibling),Ee=u(j,ue.props),go(Ee,ue),Ee.return=ee,ee=Ee;break e}a(ee,j);break}else n(ee,j);j=j.sibling}ue.type===R?(Ee=Ss(ue.props.children,ee.mode,Ee,ue.key),Ee.return=ee,ee=Ee):(Ee=Tl(ue.type,ue.key,ue.props,null,ee.mode,Ee),go(Ee,ue),Ee.return=ee,ee=Ee)}return b(ee);case M:e:{for(at=ue.key;j!==null;){if(j.key===at)if(j.tag===4&&j.stateNode.containerInfo===ue.containerInfo&&j.stateNode.implementation===ue.implementation){a(ee,j.sibling),Ee=u(j,ue.children||[]),Ee.return=ee,ee=Ee;break e}else{a(ee,j);break}else n(ee,j);j=j.sibling}Ee=Xu(ue,ee.mode,Ee),Ee.return=ee,ee=Ee}return b(ee);case E:return ue=Ts(ue),Kt(ee,j,ue,Ee)}if(W(ue))return Qe(ee,j,ue,Ee);if(Q(ue)){if(at=Q(ue),typeof at!="function")throw Error(s(150));return ue=at.call(ue),ct(ee,j,ue,Ee)}if(typeof ue.then=="function")return Kt(ee,j,Ll(ue),Ee);if(ue.$$typeof===D)return Kt(ee,j,wl(ee,ue),Ee);Ul(ee,ue)}return typeof ue=="string"&&ue!==""||typeof ue=="number"||typeof ue=="bigint"?(ue=""+ue,j!==null&&j.tag===6?(a(ee,j.sibling),Ee=u(j,ue),Ee.return=ee,ee=Ee):(a(ee,j),Ee=Gu(ue,ee.mode,Ee),Ee.return=ee,ee=Ee),b(ee)):a(ee,j)}return function(ee,j,ue,Ee){try{mo=0;var at=Kt(ee,j,ue,Ee);return lr=null,at}catch(tt){if(tt===or||tt===Nl)throw tt;var Ft=ci(29,tt,null,ee.mode);return Ft.lanes=Ee,Ft.return=ee,Ft}}}var Rs=Lm(!0),Um=Lm(!1),Va=!1;function nf(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function af(t,n){t=t.updateQueue,n.updateQueue===t&&(n.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function Ga(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function Xa(t,n,a){var o=t.updateQueue;if(o===null)return null;if(o=o.shared,(kt&2)!==0){var u=o.pending;return u===null?n.next=n:(n.next=u.next,u.next=n),o.pending=n,n=El(t),gm(t,null,a),n}return bl(t,o,n,a),El(t)}function _o(t,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var o=n.lanes;o&=t.pendingLanes,a|=o,n.lanes=a,Pn(t,a)}}function sf(t,n){var a=t.updateQueue,o=t.alternate;if(o!==null&&(o=o.updateQueue,a===o)){var u=null,d=null;if(a=a.firstBaseUpdate,a!==null){do{var b={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};d===null?u=d=b:d=d.next=b,a=a.next}while(a!==null);d===null?u=d=n:d=d.next=n}else u=d=n;a={baseState:o.baseState,firstBaseUpdate:u,lastBaseUpdate:d,shared:o.shared,callbacks:o.callbacks},t.updateQueue=a;return}t=a.lastBaseUpdate,t===null?a.firstBaseUpdate=n:t.next=n,a.lastBaseUpdate=n}var rf=!1;function vo(){if(rf){var t=rr;if(t!==null)throw t}}function xo(t,n,a,o){rf=!1;var u=t.updateQueue;Va=!1;var d=u.firstBaseUpdate,b=u.lastBaseUpdate,L=u.shared.pending;if(L!==null){u.shared.pending=null;var V=L,fe=V.next;V.next=null,b===null?d=fe:b.next=fe,b=V;var ye=t.alternate;ye!==null&&(ye=ye.updateQueue,L=ye.lastBaseUpdate,L!==b&&(L===null?ye.firstBaseUpdate=fe:L.next=fe,ye.lastBaseUpdate=V))}if(d!==null){var Te=u.baseState;b=0,ye=fe=V=null,L=d;do{var de=L.lane&-536870913,_e=de!==L.lane;if(_e?(Ct&de)===de:(o&de)===de){de!==0&&de===sr&&(rf=!0),ye!==null&&(ye=ye.next={lane:0,tag:L.tag,payload:L.payload,callback:null,next:null});e:{var Qe=t,ct=L;de=n;var Kt=a;switch(ct.tag){case 1:if(Qe=ct.payload,typeof Qe=="function"){Te=Qe.call(Kt,Te,de);break e}Te=Qe;break e;case 3:Qe.flags=Qe.flags&-65537|128;case 0:if(Qe=ct.payload,de=typeof Qe=="function"?Qe.call(Kt,Te,de):Qe,de==null)break e;Te=v({},Te,de);break e;case 2:Va=!0}}de=L.callback,de!==null&&(t.flags|=64,_e&&(t.flags|=8192),_e=u.callbacks,_e===null?u.callbacks=[de]:_e.push(de))}else _e={lane:de,tag:L.tag,payload:L.payload,callback:L.callback,next:null},ye===null?(fe=ye=_e,V=Te):ye=ye.next=_e,b|=de;if(L=L.next,L===null){if(L=u.shared.pending,L===null)break;_e=L,L=_e.next,_e.next=null,u.lastBaseUpdate=_e,u.shared.pending=null}}while(!0);ye===null&&(V=Te),u.baseState=V,u.firstBaseUpdate=fe,u.lastBaseUpdate=ye,d===null&&(u.shared.lanes=0),Ka|=b,t.lanes=b,t.memoizedState=Te}}function Om(t,n){if(typeof t!="function")throw Error(s(191,t));t.call(n)}function Pm(t,n){var a=t.callbacks;if(a!==null)for(t.callbacks=null,t=0;t<a.length;t++)Om(a[t],n)}var cr=U(null),Ol=U(0);function Im(t,n){t=ya,he(Ol,t),he(cr,n),ya=t|n.baseLanes}function of(){he(Ol,ya),he(cr,cr.current)}function lf(){ya=Ol.current,J(cr),J(Ol)}var ui=U(null),Ti=null;function Wa(t){var n=t.alternate;he(cn,cn.current&1),he(ui,t),Ti===null&&(n===null||cr.current!==null||n.memoizedState!==null)&&(Ti=t)}function cf(t){he(cn,cn.current),he(ui,t),Ti===null&&(Ti=t)}function Fm(t){t.tag===22?(he(cn,cn.current),he(ui,t),Ti===null&&(Ti=t)):qa()}function qa(){he(cn,cn.current),he(ui,ui.current)}function fi(t){J(ui),Ti===t&&(Ti=null),J(cn)}var cn=U(0);function Pl(t){for(var n=t;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||md(a)||gd(a)))return n}else if(n.tag===19&&(n.memoizedProps.revealOrder==="forwards"||n.memoizedProps.revealOrder==="backwards"||n.memoizedProps.revealOrder==="unstable_legacy-backwards"||n.memoizedProps.revealOrder==="together")){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var ha=0,gt=null,Yt=null,gn=null,Il=!1,ur=!1,ws=!1,Fl=0,So=0,fr=null,zS=0;function sn(){throw Error(s(321))}function uf(t,n){if(n===null)return!1;for(var a=0;a<n.length&&a<t.length;a++)if(!li(t[a],n[a]))return!1;return!0}function ff(t,n,a,o,u,d){return ha=d,gt=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,B.H=t===null||t.memoizedState===null?Sg:Af,ws=!1,d=a(o,u),ws=!1,ur&&(d=zm(n,a,o,u)),Bm(t),d}function Bm(t){B.H=bo;var n=Yt!==null&&Yt.next!==null;if(ha=0,gn=Yt=gt=null,Il=!1,So=0,fr=null,n)throw Error(s(300));t===null||_n||(t=t.dependencies,t!==null&&Rl(t)&&(_n=!0))}function zm(t,n,a,o){gt=t;var u=0;do{if(ur&&(fr=null),So=0,ur=!1,25<=u)throw Error(s(301));if(u+=1,gn=Yt=null,t.updateQueue!=null){var d=t.updateQueue;d.lastEffect=null,d.events=null,d.stores=null,d.memoCache!=null&&(d.memoCache.index=0)}B.H=yg,d=n(a,o)}while(ur);return d}function HS(){var t=B.H,n=t.useState()[0];return n=typeof n.then=="function"?yo(n):n,t=t.useState()[0],(Yt!==null?Yt.memoizedState:null)!==t&&(gt.flags|=1024),n}function df(){var t=Fl!==0;return Fl=0,t}function hf(t,n,a){n.updateQueue=t.updateQueue,n.flags&=-2053,t.lanes&=~a}function pf(t){if(Il){for(t=t.memoizedState;t!==null;){var n=t.queue;n!==null&&(n.pending=null),t=t.next}Il=!1}ha=0,gn=Yt=gt=null,ur=!1,So=Fl=0,fr=null}function Xn(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return gn===null?gt.memoizedState=gn=t:gn=gn.next=t,gn}function un(){if(Yt===null){var t=gt.alternate;t=t!==null?t.memoizedState:null}else t=Yt.next;var n=gn===null?gt.memoizedState:gn.next;if(n!==null)gn=n,Yt=t;else{if(t===null)throw gt.alternate===null?Error(s(467)):Error(s(310));Yt=t,t={memoizedState:Yt.memoizedState,baseState:Yt.baseState,baseQueue:Yt.baseQueue,queue:Yt.queue,next:null},gn===null?gt.memoizedState=gn=t:gn=gn.next=t}return gn}function Bl(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function yo(t){var n=So;return So+=1,fr===null&&(fr=[]),t=Cm(fr,t,n),n=gt,(gn===null?n.memoizedState:gn.next)===null&&(n=n.alternate,B.H=n===null||n.memoizedState===null?Sg:Af),t}function zl(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return yo(t);if(t.$$typeof===D)return Nn(t)}throw Error(s(438,String(t)))}function mf(t){var n=null,a=gt.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var o=gt.alternate;o!==null&&(o=o.updateQueue,o!==null&&(o=o.memoCache,o!=null&&(n={data:o.data.map(function(u){return u.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=Bl(),gt.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(t),o=0;o<t;o++)a[o]=G;return n.index++,a}function pa(t,n){return typeof n=="function"?n(t):n}function Hl(t){var n=un();return gf(n,Yt,t)}function gf(t,n,a){var o=t.queue;if(o===null)throw Error(s(311));o.lastRenderedReducer=a;var u=t.baseQueue,d=o.pending;if(d!==null){if(u!==null){var b=u.next;u.next=d.next,d.next=b}n.baseQueue=u=d,o.pending=null}if(d=t.baseState,u===null)t.memoizedState=d;else{n=u.next;var L=b=null,V=null,fe=n,ye=!1;do{var Te=fe.lane&-536870913;if(Te!==fe.lane?(Ct&Te)===Te:(ha&Te)===Te){var de=fe.revertLane;if(de===0)V!==null&&(V=V.next={lane:0,revertLane:0,gesture:null,action:fe.action,hasEagerState:fe.hasEagerState,eagerState:fe.eagerState,next:null}),Te===sr&&(ye=!0);else if((ha&de)===de){fe=fe.next,de===sr&&(ye=!0);continue}else Te={lane:0,revertLane:fe.revertLane,gesture:null,action:fe.action,hasEagerState:fe.hasEagerState,eagerState:fe.eagerState,next:null},V===null?(L=V=Te,b=d):V=V.next=Te,gt.lanes|=de,Ka|=de;Te=fe.action,ws&&a(d,Te),d=fe.hasEagerState?fe.eagerState:a(d,Te)}else de={lane:Te,revertLane:fe.revertLane,gesture:fe.gesture,action:fe.action,hasEagerState:fe.hasEagerState,eagerState:fe.eagerState,next:null},V===null?(L=V=de,b=d):V=V.next=de,gt.lanes|=Te,Ka|=Te;fe=fe.next}while(fe!==null&&fe!==n);if(V===null?b=d:V.next=L,!li(d,t.memoizedState)&&(_n=!0,ye&&(a=rr,a!==null)))throw a;t.memoizedState=d,t.baseState=b,t.baseQueue=V,o.lastRenderedState=d}return u===null&&(o.lanes=0),[t.memoizedState,o.dispatch]}function _f(t){var n=un(),a=n.queue;if(a===null)throw Error(s(311));a.lastRenderedReducer=t;var o=a.dispatch,u=a.pending,d=n.memoizedState;if(u!==null){a.pending=null;var b=u=u.next;do d=t(d,b.action),b=b.next;while(b!==u);li(d,n.memoizedState)||(_n=!0),n.memoizedState=d,n.baseQueue===null&&(n.baseState=d),a.lastRenderedState=d}return[d,o]}function Hm(t,n,a){var o=gt,u=un(),d=Ot;if(d){if(a===void 0)throw Error(s(407));a=a()}else a=n();var b=!li((Yt||u).memoizedState,a);if(b&&(u.memoizedState=a,_n=!0),u=u.queue,Sf(Gm.bind(null,o,u,t),[t]),u.getSnapshot!==n||b||gn!==null&&gn.memoizedState.tag&1){if(o.flags|=2048,dr(9,{destroy:void 0},Vm.bind(null,o,u,a,n),null),Jt===null)throw Error(s(349));d||(ha&127)!==0||km(o,n,a)}return a}function km(t,n,a){t.flags|=16384,t={getSnapshot:n,value:a},n=gt.updateQueue,n===null?(n=Bl(),gt.updateQueue=n,n.stores=[t]):(a=n.stores,a===null?n.stores=[t]:a.push(t))}function Vm(t,n,a,o){n.value=a,n.getSnapshot=o,Xm(n)&&Wm(t)}function Gm(t,n,a){return a(function(){Xm(n)&&Wm(t)})}function Xm(t){var n=t.getSnapshot;t=t.value;try{var a=n();return!li(t,a)}catch{return!0}}function Wm(t){var n=xs(t,2);n!==null&&ni(n,t,2)}function vf(t){var n=Xn();if(typeof t=="function"){var a=t;if(t=a(),ws){Me(!0);try{a()}finally{Me(!1)}}}return n.memoizedState=n.baseState=t,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:pa,lastRenderedState:t},n}function qm(t,n,a,o){return t.baseState=a,gf(t,Yt,typeof o=="function"?o:pa)}function kS(t,n,a,o,u){if(Gl(t))throw Error(s(485));if(t=n.action,t!==null){var d={payload:u,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(b){d.listeners.push(b)}};B.T!==null?a(!0):d.isTransition=!1,o(d),a=n.pending,a===null?(d.next=n.pending=d,Ym(n,d)):(d.next=a.next,n.pending=a.next=d)}}function Ym(t,n){var a=n.action,o=n.payload,u=t.state;if(n.isTransition){var d=B.T,b={};B.T=b;try{var L=a(u,o),V=B.S;V!==null&&V(b,L),jm(t,n,L)}catch(fe){xf(t,n,fe)}finally{d!==null&&b.types!==null&&(d.types=b.types),B.T=d}}else try{d=a(u,o),jm(t,n,d)}catch(fe){xf(t,n,fe)}}function jm(t,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(o){Km(t,n,o)},function(o){return xf(t,n,o)}):Km(t,n,a)}function Km(t,n,a){n.status="fulfilled",n.value=a,Zm(n),t.state=a,n=t.pending,n!==null&&(a=n.next,a===n?t.pending=null:(a=a.next,n.next=a,Ym(t,a)))}function xf(t,n,a){var o=t.pending;if(t.pending=null,o!==null){o=o.next;do n.status="rejected",n.reason=a,Zm(n),n=n.next;while(n!==o)}t.action=null}function Zm(t){t=t.listeners;for(var n=0;n<t.length;n++)(0,t[n])()}function Qm(t,n){return n}function Jm(t,n){if(Ot){var a=Jt.formState;if(a!==null){e:{var o=gt;if(Ot){if(en){t:{for(var u=en,d=Ei;u.nodeType!==8;){if(!d){u=null;break t}if(u=Ai(u.nextSibling),u===null){u=null;break t}}d=u.data,u=d==="F!"||d==="F"?u:null}if(u){en=Ai(u.nextSibling),o=u.data==="F!";break e}}Ha(o)}o=!1}o&&(n=a[0])}}return a=Xn(),a.memoizedState=a.baseState=n,o={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Qm,lastRenderedState:n},a.queue=o,a=_g.bind(null,gt,o),o.dispatch=a,o=vf(!1),d=Tf.bind(null,gt,!1,o.queue),o=Xn(),u={state:n,dispatch:null,action:t,pending:null},o.queue=u,a=kS.bind(null,gt,u,d,a),u.dispatch=a,o.memoizedState=t,[n,a,!1]}function $m(t){var n=un();return eg(n,Yt,t)}function eg(t,n,a){if(n=gf(t,n,Qm)[0],t=Hl(pa)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var o=yo(n)}catch(b){throw b===or?Nl:b}else o=n;n=un();var u=n.queue,d=u.dispatch;return a!==n.memoizedState&&(gt.flags|=2048,dr(9,{destroy:void 0},VS.bind(null,u,a),null)),[o,d,t]}function VS(t,n){t.action=n}function tg(t){var n=un(),a=Yt;if(a!==null)return eg(n,a,t);un(),n=n.memoizedState,a=un();var o=a.queue.dispatch;return a.memoizedState=t,[n,o,!1]}function dr(t,n,a,o){return t={tag:t,create:a,deps:o,inst:n,next:null},n=gt.updateQueue,n===null&&(n=Bl(),gt.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=t.next=t:(o=a.next,a.next=t,t.next=o,n.lastEffect=t),t}function ng(){return un().memoizedState}function kl(t,n,a,o){var u=Xn();gt.flags|=t,u.memoizedState=dr(1|n,{destroy:void 0},a,o===void 0?null:o)}function Vl(t,n,a,o){var u=un();o=o===void 0?null:o;var d=u.memoizedState.inst;Yt!==null&&o!==null&&uf(o,Yt.memoizedState.deps)?u.memoizedState=dr(n,d,a,o):(gt.flags|=t,u.memoizedState=dr(1|n,d,a,o))}function ig(t,n){kl(8390656,8,t,n)}function Sf(t,n){Vl(2048,8,t,n)}function GS(t){gt.flags|=4;var n=gt.updateQueue;if(n===null)n=Bl(),gt.updateQueue=n,n.events=[t];else{var a=n.events;a===null?n.events=[t]:a.push(t)}}function ag(t){var n=un().memoizedState;return GS({ref:n,nextImpl:t}),function(){if((kt&2)!==0)throw Error(s(440));return n.impl.apply(void 0,arguments)}}function sg(t,n){return Vl(4,2,t,n)}function rg(t,n){return Vl(4,4,t,n)}function og(t,n){if(typeof n=="function"){t=t();var a=n(t);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return t=t(),n.current=t,function(){n.current=null}}function lg(t,n,a){a=a!=null?a.concat([t]):null,Vl(4,4,og.bind(null,n,t),a)}function yf(){}function cg(t,n){var a=un();n=n===void 0?null:n;var o=a.memoizedState;return n!==null&&uf(n,o[1])?o[0]:(a.memoizedState=[t,n],t)}function ug(t,n){var a=un();n=n===void 0?null:n;var o=a.memoizedState;if(n!==null&&uf(n,o[1]))return o[0];if(o=t(),ws){Me(!0);try{t()}finally{Me(!1)}}return a.memoizedState=[o,n],o}function Mf(t,n,a){return a===void 0||(ha&1073741824)!==0&&(Ct&261930)===0?t.memoizedState=n:(t.memoizedState=a,t=f0(),gt.lanes|=t,Ka|=t,a)}function fg(t,n,a,o){return li(a,n)?a:cr.current!==null?(t=Mf(t,a,o),li(t,n)||(_n=!0),t):(ha&42)===0||(ha&1073741824)!==0&&(Ct&261930)===0?(_n=!0,t.memoizedState=a):(t=f0(),gt.lanes|=t,Ka|=t,n)}function dg(t,n,a,o,u){var d=H.p;H.p=d!==0&&8>d?d:8;var b=B.T,L={};B.T=L,Tf(t,!1,n,a);try{var V=u(),fe=B.S;if(fe!==null&&fe(L,V),V!==null&&typeof V=="object"&&typeof V.then=="function"){var ye=BS(V,o);Mo(t,n,ye,pi(t))}else Mo(t,n,o,pi(t))}catch(Te){Mo(t,n,{then:function(){},status:"rejected",reason:Te},pi())}finally{H.p=d,b!==null&&L.types!==null&&(b.types=L.types),B.T=b}}function XS(){}function bf(t,n,a,o){if(t.tag!==5)throw Error(s(476));var u=hg(t).queue;dg(t,u,n,le,a===null?XS:function(){return pg(t),a(o)})}function hg(t){var n=t.memoizedState;if(n!==null)return n;n={memoizedState:le,baseState:le,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:pa,lastRenderedState:le},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:pa,lastRenderedState:a},next:null},t.memoizedState=n,t=t.alternate,t!==null&&(t.memoizedState=n),n}function pg(t){var n=hg(t);n.next===null&&(n=t.alternate.memoizedState),Mo(t,n.next.queue,{},pi())}function Ef(){return Nn(zo)}function mg(){return un().memoizedState}function gg(){return un().memoizedState}function WS(t){for(var n=t.return;n!==null;){switch(n.tag){case 24:case 3:var a=pi();t=Ga(a);var o=Xa(n,t,a);o!==null&&(ni(o,n,a),_o(o,n,a)),n={cache:Ju()},t.payload=n;return}n=n.return}}function qS(t,n,a){var o=pi();a={lane:o,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},Gl(t)?vg(n,a):(a=ku(t,n,a,o),a!==null&&(ni(a,t,o),xg(a,n,o)))}function _g(t,n,a){var o=pi();Mo(t,n,a,o)}function Mo(t,n,a,o){var u={lane:o,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(Gl(t))vg(n,u);else{var d=t.alternate;if(t.lanes===0&&(d===null||d.lanes===0)&&(d=n.lastRenderedReducer,d!==null))try{var b=n.lastRenderedState,L=d(b,a);if(u.hasEagerState=!0,u.eagerState=L,li(L,b))return bl(t,n,u,0),Jt===null&&Ml(),!1}catch{}if(a=ku(t,n,u,o),a!==null)return ni(a,t,o),xg(a,n,o),!0}return!1}function Tf(t,n,a,o){if(o={lane:2,revertLane:id(),gesture:null,action:o,hasEagerState:!1,eagerState:null,next:null},Gl(t)){if(n)throw Error(s(479))}else n=ku(t,a,o,2),n!==null&&ni(n,t,2)}function Gl(t){var n=t.alternate;return t===gt||n!==null&&n===gt}function vg(t,n){ur=Il=!0;var a=t.pending;a===null?n.next=n:(n.next=a.next,a.next=n),t.pending=n}function xg(t,n,a){if((a&4194048)!==0){var o=n.lanes;o&=t.pendingLanes,a|=o,n.lanes=a,Pn(t,a)}}var bo={readContext:Nn,use:zl,useCallback:sn,useContext:sn,useEffect:sn,useImperativeHandle:sn,useLayoutEffect:sn,useInsertionEffect:sn,useMemo:sn,useReducer:sn,useRef:sn,useState:sn,useDebugValue:sn,useDeferredValue:sn,useTransition:sn,useSyncExternalStore:sn,useId:sn,useHostTransitionStatus:sn,useFormState:sn,useActionState:sn,useOptimistic:sn,useMemoCache:sn,useCacheRefresh:sn};bo.useEffectEvent=sn;var Sg={readContext:Nn,use:zl,useCallback:function(t,n){return Xn().memoizedState=[t,n===void 0?null:n],t},useContext:Nn,useEffect:ig,useImperativeHandle:function(t,n,a){a=a!=null?a.concat([t]):null,kl(4194308,4,og.bind(null,n,t),a)},useLayoutEffect:function(t,n){return kl(4194308,4,t,n)},useInsertionEffect:function(t,n){kl(4,2,t,n)},useMemo:function(t,n){var a=Xn();n=n===void 0?null:n;var o=t();if(ws){Me(!0);try{t()}finally{Me(!1)}}return a.memoizedState=[o,n],o},useReducer:function(t,n,a){var o=Xn();if(a!==void 0){var u=a(n);if(ws){Me(!0);try{a(n)}finally{Me(!1)}}}else u=n;return o.memoizedState=o.baseState=u,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:u},o.queue=t,t=t.dispatch=qS.bind(null,gt,t),[o.memoizedState,t]},useRef:function(t){var n=Xn();return t={current:t},n.memoizedState=t},useState:function(t){t=vf(t);var n=t.queue,a=_g.bind(null,gt,n);return n.dispatch=a,[t.memoizedState,a]},useDebugValue:yf,useDeferredValue:function(t,n){var a=Xn();return Mf(a,t,n)},useTransition:function(){var t=vf(!1);return t=dg.bind(null,gt,t.queue,!0,!1),Xn().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,n,a){var o=gt,u=Xn();if(Ot){if(a===void 0)throw Error(s(407));a=a()}else{if(a=n(),Jt===null)throw Error(s(349));(Ct&127)!==0||km(o,n,a)}u.memoizedState=a;var d={value:a,getSnapshot:n};return u.queue=d,ig(Gm.bind(null,o,d,t),[t]),o.flags|=2048,dr(9,{destroy:void 0},Vm.bind(null,o,d,a,n),null),a},useId:function(){var t=Xn(),n=Jt.identifierPrefix;if(Ot){var a=Yi,o=qi;a=(o&~(1<<32-Pe(o)-1)).toString(32)+a,n="_"+n+"R_"+a,a=Fl++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=zS++,n="_"+n+"r_"+a.toString(32)+"_";return t.memoizedState=n},useHostTransitionStatus:Ef,useFormState:Jm,useActionState:Jm,useOptimistic:function(t){var n=Xn();n.memoizedState=n.baseState=t;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=Tf.bind(null,gt,!0,a),a.dispatch=n,[t,n]},useMemoCache:mf,useCacheRefresh:function(){return Xn().memoizedState=WS.bind(null,gt)},useEffectEvent:function(t){var n=Xn(),a={impl:t};return n.memoizedState=a,function(){if((kt&2)!==0)throw Error(s(440));return a.impl.apply(void 0,arguments)}}},Af={readContext:Nn,use:zl,useCallback:cg,useContext:Nn,useEffect:Sf,useImperativeHandle:lg,useInsertionEffect:sg,useLayoutEffect:rg,useMemo:ug,useReducer:Hl,useRef:ng,useState:function(){return Hl(pa)},useDebugValue:yf,useDeferredValue:function(t,n){var a=un();return fg(a,Yt.memoizedState,t,n)},useTransition:function(){var t=Hl(pa)[0],n=un().memoizedState;return[typeof t=="boolean"?t:yo(t),n]},useSyncExternalStore:Hm,useId:mg,useHostTransitionStatus:Ef,useFormState:$m,useActionState:$m,useOptimistic:function(t,n){var a=un();return qm(a,Yt,t,n)},useMemoCache:mf,useCacheRefresh:gg};Af.useEffectEvent=ag;var yg={readContext:Nn,use:zl,useCallback:cg,useContext:Nn,useEffect:Sf,useImperativeHandle:lg,useInsertionEffect:sg,useLayoutEffect:rg,useMemo:ug,useReducer:_f,useRef:ng,useState:function(){return _f(pa)},useDebugValue:yf,useDeferredValue:function(t,n){var a=un();return Yt===null?Mf(a,t,n):fg(a,Yt.memoizedState,t,n)},useTransition:function(){var t=_f(pa)[0],n=un().memoizedState;return[typeof t=="boolean"?t:yo(t),n]},useSyncExternalStore:Hm,useId:mg,useHostTransitionStatus:Ef,useFormState:tg,useActionState:tg,useOptimistic:function(t,n){var a=un();return Yt!==null?qm(a,Yt,t,n):(a.baseState=t,[t,a.queue.dispatch])},useMemoCache:mf,useCacheRefresh:gg};yg.useEffectEvent=ag;function Rf(t,n,a,o){n=t.memoizedState,a=a(o,n),a=a==null?n:v({},n,a),t.memoizedState=a,t.lanes===0&&(t.updateQueue.baseState=a)}var wf={enqueueSetState:function(t,n,a){t=t._reactInternals;var o=pi(),u=Ga(o);u.payload=n,a!=null&&(u.callback=a),n=Xa(t,u,o),n!==null&&(ni(n,t,o),_o(n,t,o))},enqueueReplaceState:function(t,n,a){t=t._reactInternals;var o=pi(),u=Ga(o);u.tag=1,u.payload=n,a!=null&&(u.callback=a),n=Xa(t,u,o),n!==null&&(ni(n,t,o),_o(n,t,o))},enqueueForceUpdate:function(t,n){t=t._reactInternals;var a=pi(),o=Ga(a);o.tag=2,n!=null&&(o.callback=n),n=Xa(t,o,a),n!==null&&(ni(n,t,a),_o(n,t,a))}};function Mg(t,n,a,o,u,d,b){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(o,d,b):n.prototype&&n.prototype.isPureReactComponent?!lo(a,o)||!lo(u,d):!0}function bg(t,n,a,o){t=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,o),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,o),n.state!==t&&wf.enqueueReplaceState(n,n.state,null)}function Cs(t,n){var a=n;if("ref"in n){a={};for(var o in n)o!=="ref"&&(a[o]=n[o])}if(t=t.defaultProps){a===n&&(a=v({},a));for(var u in t)a[u]===void 0&&(a[u]=t[u])}return a}function Eg(t){yl(t)}function Tg(t){console.error(t)}function Ag(t){yl(t)}function Xl(t,n){try{var a=t.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(o){setTimeout(function(){throw o})}}function Rg(t,n,a){try{var o=t.onCaughtError;o(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function Cf(t,n,a){return a=Ga(a),a.tag=3,a.payload={element:null},a.callback=function(){Xl(t,n)},a}function wg(t){return t=Ga(t),t.tag=3,t}function Cg(t,n,a,o){var u=a.type.getDerivedStateFromError;if(typeof u=="function"){var d=o.value;t.payload=function(){return u(d)},t.callback=function(){Rg(n,a,o)}}var b=a.stateNode;b!==null&&typeof b.componentDidCatch=="function"&&(t.callback=function(){Rg(n,a,o),typeof u!="function"&&(Za===null?Za=new Set([this]):Za.add(this));var L=o.stack;this.componentDidCatch(o.value,{componentStack:L!==null?L:""})})}function YS(t,n,a,o,u){if(a.flags|=32768,o!==null&&typeof o=="object"&&typeof o.then=="function"){if(n=a.alternate,n!==null&&ar(n,a,u,!0),a=ui.current,a!==null){switch(a.tag){case 31:case 13:return Ti===null?nc():a.alternate===null&&rn===0&&(rn=3),a.flags&=-257,a.flags|=65536,a.lanes=u,o===Dl?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([o]):n.add(o),ed(t,o,u)),!1;case 22:return a.flags|=65536,o===Dl?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([o])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([o]):a.add(o)),ed(t,o,u)),!1}throw Error(s(435,a.tag))}return ed(t,o,u),nc(),!1}if(Ot)return n=ui.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=u,o!==Yu&&(t=Error(s(422),{cause:o}),fo(yi(t,a)))):(o!==Yu&&(n=Error(s(423),{cause:o}),fo(yi(n,a))),t=t.current.alternate,t.flags|=65536,u&=-u,t.lanes|=u,o=yi(o,a),u=Cf(t.stateNode,o,u),sf(t,u),rn!==4&&(rn=2)),!1;var d=Error(s(520),{cause:o});if(d=yi(d,a),Do===null?Do=[d]:Do.push(d),rn!==4&&(rn=2),n===null)return!0;o=yi(o,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,t=u&-u,a.lanes|=t,t=Cf(a.stateNode,o,t),sf(a,t),!1;case 1:if(n=a.type,d=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||d!==null&&typeof d.componentDidCatch=="function"&&(Za===null||!Za.has(d))))return a.flags|=65536,u&=-u,a.lanes|=u,u=wg(u),Cg(u,t,a,o),sf(a,u),!1}a=a.return}while(a!==null);return!1}var Nf=Error(s(461)),_n=!1;function Dn(t,n,a,o){n.child=t===null?Um(n,null,a,o):Rs(n,t.child,a,o)}function Ng(t,n,a,o,u){a=a.render;var d=n.ref;if("ref"in o){var b={};for(var L in o)L!=="ref"&&(b[L]=o[L])}else b=o;return bs(n),o=ff(t,n,a,b,d,u),L=df(),t!==null&&!_n?(hf(t,n,u),ma(t,n,u)):(Ot&&L&&Wu(n),n.flags|=1,Dn(t,n,o,u),n.child)}function Dg(t,n,a,o,u){if(t===null){var d=a.type;return typeof d=="function"&&!Vu(d)&&d.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=d,Lg(t,n,d,o,u)):(t=Tl(a.type,null,o,n,n.mode,u),t.ref=n.ref,t.return=n,n.child=t)}if(d=t.child,!Bf(t,u)){var b=d.memoizedProps;if(a=a.compare,a=a!==null?a:lo,a(b,o)&&t.ref===n.ref)return ma(t,n,u)}return n.flags|=1,t=ca(d,o),t.ref=n.ref,t.return=n,n.child=t}function Lg(t,n,a,o,u){if(t!==null){var d=t.memoizedProps;if(lo(d,o)&&t.ref===n.ref)if(_n=!1,n.pendingProps=o=d,Bf(t,u))(t.flags&131072)!==0&&(_n=!0);else return n.lanes=t.lanes,ma(t,n,u)}return Df(t,n,a,o,u)}function Ug(t,n,a,o){var u=o.children,d=t!==null?t.memoizedState:null;if(t===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),o.mode==="hidden"){if((n.flags&128)!==0){if(d=d!==null?d.baseLanes|a:a,t!==null){for(o=n.child=t.child,u=0;o!==null;)u=u|o.lanes|o.childLanes,o=o.sibling;o=u&~d}else o=0,n.child=null;return Og(t,n,d,a,o)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},t!==null&&Cl(n,d!==null?d.cachePool:null),d!==null?Im(n,d):of(),Fm(n);else return o=n.lanes=536870912,Og(t,n,d!==null?d.baseLanes|a:a,a,o)}else d!==null?(Cl(n,d.cachePool),Im(n,d),qa(),n.memoizedState=null):(t!==null&&Cl(n,null),of(),qa());return Dn(t,n,u,a),n.child}function Eo(t,n){return t!==null&&t.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function Og(t,n,a,o,u){var d=ef();return d=d===null?null:{parent:mn._currentValue,pool:d},n.memoizedState={baseLanes:a,cachePool:d},t!==null&&Cl(n,null),of(),Fm(n),t!==null&&ar(t,n,o,!0),n.childLanes=u,null}function Wl(t,n){return n=Yl({mode:n.mode,children:n.children},t.mode),n.ref=t.ref,t.child=n,n.return=t,n}function Pg(t,n,a){return Rs(n,t.child,null,a),t=Wl(n,n.pendingProps),t.flags|=2,fi(n),n.memoizedState=null,t}function jS(t,n,a){var o=n.pendingProps,u=(n.flags&128)!==0;if(n.flags&=-129,t===null){if(Ot){if(o.mode==="hidden")return t=Wl(n,o),n.lanes=536870912,Eo(null,t);if(cf(n),(t=en)?(t=Y0(t,Ei),t=t!==null&&t.data==="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Ba!==null?{id:qi,overflow:Yi}:null,retryLane:536870912,hydrationErrors:null},a=vm(t),a.return=n,n.child=a,Cn=n,en=null)):t=null,t===null)throw Ha(n);return n.lanes=536870912,null}return Wl(n,o)}var d=t.memoizedState;if(d!==null){var b=d.dehydrated;if(cf(n),u)if(n.flags&256)n.flags&=-257,n=Pg(t,n,a);else if(n.memoizedState!==null)n.child=t.child,n.flags|=128,n=null;else throw Error(s(558));else if(_n||ar(t,n,a,!1),u=(a&t.childLanes)!==0,_n||u){if(o=Jt,o!==null&&(b=ri(o,a),b!==0&&b!==d.retryLane))throw d.retryLane=b,xs(t,b),ni(o,t,b),Nf;nc(),n=Pg(t,n,a)}else t=d.treeContext,en=Ai(b.nextSibling),Cn=n,Ot=!0,za=null,Ei=!1,t!==null&&ym(n,t),n=Wl(n,o),n.flags|=4096;return n}return t=ca(t.child,{mode:o.mode,children:o.children}),t.ref=n.ref,n.child=t,t.return=n,t}function ql(t,n){var a=n.ref;if(a===null)t!==null&&t.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(s(284));(t===null||t.ref!==a)&&(n.flags|=4194816)}}function Df(t,n,a,o,u){return bs(n),a=ff(t,n,a,o,void 0,u),o=df(),t!==null&&!_n?(hf(t,n,u),ma(t,n,u)):(Ot&&o&&Wu(n),n.flags|=1,Dn(t,n,a,u),n.child)}function Ig(t,n,a,o,u,d){return bs(n),n.updateQueue=null,a=zm(n,o,a,u),Bm(t),o=df(),t!==null&&!_n?(hf(t,n,d),ma(t,n,d)):(Ot&&o&&Wu(n),n.flags|=1,Dn(t,n,a,d),n.child)}function Fg(t,n,a,o,u){if(bs(n),n.stateNode===null){var d=er,b=a.contextType;typeof b=="object"&&b!==null&&(d=Nn(b)),d=new a(o,d),n.memoizedState=d.state!==null&&d.state!==void 0?d.state:null,d.updater=wf,n.stateNode=d,d._reactInternals=n,d=n.stateNode,d.props=o,d.state=n.memoizedState,d.refs={},nf(n),b=a.contextType,d.context=typeof b=="object"&&b!==null?Nn(b):er,d.state=n.memoizedState,b=a.getDerivedStateFromProps,typeof b=="function"&&(Rf(n,a,b,o),d.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof d.getSnapshotBeforeUpdate=="function"||typeof d.UNSAFE_componentWillMount!="function"&&typeof d.componentWillMount!="function"||(b=d.state,typeof d.componentWillMount=="function"&&d.componentWillMount(),typeof d.UNSAFE_componentWillMount=="function"&&d.UNSAFE_componentWillMount(),b!==d.state&&wf.enqueueReplaceState(d,d.state,null),xo(n,o,d,u),vo(),d.state=n.memoizedState),typeof d.componentDidMount=="function"&&(n.flags|=4194308),o=!0}else if(t===null){d=n.stateNode;var L=n.memoizedProps,V=Cs(a,L);d.props=V;var fe=d.context,ye=a.contextType;b=er,typeof ye=="object"&&ye!==null&&(b=Nn(ye));var Te=a.getDerivedStateFromProps;ye=typeof Te=="function"||typeof d.getSnapshotBeforeUpdate=="function",L=n.pendingProps!==L,ye||typeof d.UNSAFE_componentWillReceiveProps!="function"&&typeof d.componentWillReceiveProps!="function"||(L||fe!==b)&&bg(n,d,o,b),Va=!1;var de=n.memoizedState;d.state=de,xo(n,o,d,u),vo(),fe=n.memoizedState,L||de!==fe||Va?(typeof Te=="function"&&(Rf(n,a,Te,o),fe=n.memoizedState),(V=Va||Mg(n,a,V,o,de,fe,b))?(ye||typeof d.UNSAFE_componentWillMount!="function"&&typeof d.componentWillMount!="function"||(typeof d.componentWillMount=="function"&&d.componentWillMount(),typeof d.UNSAFE_componentWillMount=="function"&&d.UNSAFE_componentWillMount()),typeof d.componentDidMount=="function"&&(n.flags|=4194308)):(typeof d.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=o,n.memoizedState=fe),d.props=o,d.state=fe,d.context=b,o=V):(typeof d.componentDidMount=="function"&&(n.flags|=4194308),o=!1)}else{d=n.stateNode,af(t,n),b=n.memoizedProps,ye=Cs(a,b),d.props=ye,Te=n.pendingProps,de=d.context,fe=a.contextType,V=er,typeof fe=="object"&&fe!==null&&(V=Nn(fe)),L=a.getDerivedStateFromProps,(fe=typeof L=="function"||typeof d.getSnapshotBeforeUpdate=="function")||typeof d.UNSAFE_componentWillReceiveProps!="function"&&typeof d.componentWillReceiveProps!="function"||(b!==Te||de!==V)&&bg(n,d,o,V),Va=!1,de=n.memoizedState,d.state=de,xo(n,o,d,u),vo();var _e=n.memoizedState;b!==Te||de!==_e||Va||t!==null&&t.dependencies!==null&&Rl(t.dependencies)?(typeof L=="function"&&(Rf(n,a,L,o),_e=n.memoizedState),(ye=Va||Mg(n,a,ye,o,de,_e,V)||t!==null&&t.dependencies!==null&&Rl(t.dependencies))?(fe||typeof d.UNSAFE_componentWillUpdate!="function"&&typeof d.componentWillUpdate!="function"||(typeof d.componentWillUpdate=="function"&&d.componentWillUpdate(o,_e,V),typeof d.UNSAFE_componentWillUpdate=="function"&&d.UNSAFE_componentWillUpdate(o,_e,V)),typeof d.componentDidUpdate=="function"&&(n.flags|=4),typeof d.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof d.componentDidUpdate!="function"||b===t.memoizedProps&&de===t.memoizedState||(n.flags|=4),typeof d.getSnapshotBeforeUpdate!="function"||b===t.memoizedProps&&de===t.memoizedState||(n.flags|=1024),n.memoizedProps=o,n.memoizedState=_e),d.props=o,d.state=_e,d.context=V,o=ye):(typeof d.componentDidUpdate!="function"||b===t.memoizedProps&&de===t.memoizedState||(n.flags|=4),typeof d.getSnapshotBeforeUpdate!="function"||b===t.memoizedProps&&de===t.memoizedState||(n.flags|=1024),o=!1)}return d=o,ql(t,n),o=(n.flags&128)!==0,d||o?(d=n.stateNode,a=o&&typeof a.getDerivedStateFromError!="function"?null:d.render(),n.flags|=1,t!==null&&o?(n.child=Rs(n,t.child,null,u),n.child=Rs(n,null,a,u)):Dn(t,n,a,u),n.memoizedState=d.state,t=n.child):t=ma(t,n,u),t}function Bg(t,n,a,o){return ys(),n.flags|=256,Dn(t,n,a,o),n.child}var Lf={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Uf(t){return{baseLanes:t,cachePool:Rm()}}function Of(t,n,a){return t=t!==null?t.childLanes&~a:0,n&&(t|=hi),t}function zg(t,n,a){var o=n.pendingProps,u=!1,d=(n.flags&128)!==0,b;if((b=d)||(b=t!==null&&t.memoizedState===null?!1:(cn.current&2)!==0),b&&(u=!0,n.flags&=-129),b=(n.flags&32)!==0,n.flags&=-33,t===null){if(Ot){if(u?Wa(n):qa(),(t=en)?(t=Y0(t,Ei),t=t!==null&&t.data!=="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Ba!==null?{id:qi,overflow:Yi}:null,retryLane:536870912,hydrationErrors:null},a=vm(t),a.return=n,n.child=a,Cn=n,en=null)):t=null,t===null)throw Ha(n);return gd(t)?n.lanes=32:n.lanes=536870912,null}var L=o.children;return o=o.fallback,u?(qa(),u=n.mode,L=Yl({mode:"hidden",children:L},u),o=Ss(o,u,a,null),L.return=n,o.return=n,L.sibling=o,n.child=L,o=n.child,o.memoizedState=Uf(a),o.childLanes=Of(t,b,a),n.memoizedState=Lf,Eo(null,o)):(Wa(n),Pf(n,L))}var V=t.memoizedState;if(V!==null&&(L=V.dehydrated,L!==null)){if(d)n.flags&256?(Wa(n),n.flags&=-257,n=If(t,n,a)):n.memoizedState!==null?(qa(),n.child=t.child,n.flags|=128,n=null):(qa(),L=o.fallback,u=n.mode,o=Yl({mode:"visible",children:o.children},u),L=Ss(L,u,a,null),L.flags|=2,o.return=n,L.return=n,o.sibling=L,n.child=o,Rs(n,t.child,null,a),o=n.child,o.memoizedState=Uf(a),o.childLanes=Of(t,b,a),n.memoizedState=Lf,n=Eo(null,o));else if(Wa(n),gd(L)){if(b=L.nextSibling&&L.nextSibling.dataset,b)var fe=b.dgst;b=fe,o=Error(s(419)),o.stack="",o.digest=b,fo({value:o,source:null,stack:null}),n=If(t,n,a)}else if(_n||ar(t,n,a,!1),b=(a&t.childLanes)!==0,_n||b){if(b=Jt,b!==null&&(o=ri(b,a),o!==0&&o!==V.retryLane))throw V.retryLane=o,xs(t,o),ni(b,t,o),Nf;md(L)||nc(),n=If(t,n,a)}else md(L)?(n.flags|=192,n.child=t.child,n=null):(t=V.treeContext,en=Ai(L.nextSibling),Cn=n,Ot=!0,za=null,Ei=!1,t!==null&&ym(n,t),n=Pf(n,o.children),n.flags|=4096);return n}return u?(qa(),L=o.fallback,u=n.mode,V=t.child,fe=V.sibling,o=ca(V,{mode:"hidden",children:o.children}),o.subtreeFlags=V.subtreeFlags&65011712,fe!==null?L=ca(fe,L):(L=Ss(L,u,a,null),L.flags|=2),L.return=n,o.return=n,o.sibling=L,n.child=o,Eo(null,o),o=n.child,L=t.child.memoizedState,L===null?L=Uf(a):(u=L.cachePool,u!==null?(V=mn._currentValue,u=u.parent!==V?{parent:V,pool:V}:u):u=Rm(),L={baseLanes:L.baseLanes|a,cachePool:u}),o.memoizedState=L,o.childLanes=Of(t,b,a),n.memoizedState=Lf,Eo(t.child,o)):(Wa(n),a=t.child,t=a.sibling,a=ca(a,{mode:"visible",children:o.children}),a.return=n,a.sibling=null,t!==null&&(b=n.deletions,b===null?(n.deletions=[t],n.flags|=16):b.push(t)),n.child=a,n.memoizedState=null,a)}function Pf(t,n){return n=Yl({mode:"visible",children:n},t.mode),n.return=t,t.child=n}function Yl(t,n){return t=ci(22,t,null,n),t.lanes=0,t}function If(t,n,a){return Rs(n,t.child,null,a),t=Pf(n,n.pendingProps.children),t.flags|=2,n.memoizedState=null,t}function Hg(t,n,a){t.lanes|=n;var o=t.alternate;o!==null&&(o.lanes|=n),Zu(t.return,n,a)}function Ff(t,n,a,o,u,d){var b=t.memoizedState;b===null?t.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:o,tail:a,tailMode:u,treeForkCount:d}:(b.isBackwards=n,b.rendering=null,b.renderingStartTime=0,b.last=o,b.tail=a,b.tailMode=u,b.treeForkCount=d)}function kg(t,n,a){var o=n.pendingProps,u=o.revealOrder,d=o.tail;o=o.children;var b=cn.current,L=(b&2)!==0;if(L?(b=b&1|2,n.flags|=128):b&=1,he(cn,b),Dn(t,n,o,a),o=Ot?uo:0,!L&&t!==null&&(t.flags&128)!==0)e:for(t=n.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&Hg(t,a,n);else if(t.tag===19)Hg(t,a,n);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break e;for(;t.sibling===null;){if(t.return===null||t.return===n)break e;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(u){case"forwards":for(a=n.child,u=null;a!==null;)t=a.alternate,t!==null&&Pl(t)===null&&(u=a),a=a.sibling;a=u,a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null),Ff(n,!1,u,a,d,o);break;case"backwards":case"unstable_legacy-backwards":for(a=null,u=n.child,n.child=null;u!==null;){if(t=u.alternate,t!==null&&Pl(t)===null){n.child=u;break}t=u.sibling,u.sibling=a,a=u,u=t}Ff(n,!0,a,null,d,o);break;case"together":Ff(n,!1,null,null,void 0,o);break;default:n.memoizedState=null}return n.child}function ma(t,n,a){if(t!==null&&(n.dependencies=t.dependencies),Ka|=n.lanes,(a&n.childLanes)===0)if(t!==null){if(ar(t,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(t!==null&&n.child!==t.child)throw Error(s(153));if(n.child!==null){for(t=n.child,a=ca(t,t.pendingProps),n.child=a,a.return=n;t.sibling!==null;)t=t.sibling,a=a.sibling=ca(t,t.pendingProps),a.return=n;a.sibling=null}return n.child}function Bf(t,n){return(t.lanes&n)!==0?!0:(t=t.dependencies,!!(t!==null&&Rl(t)))}function KS(t,n,a){switch(n.tag){case 3:ve(n,n.stateNode.containerInfo),ka(n,mn,t.memoizedState.cache),ys();break;case 27:case 5:nt(n);break;case 4:ve(n,n.stateNode.containerInfo);break;case 10:ka(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,cf(n),null;break;case 13:var o=n.memoizedState;if(o!==null)return o.dehydrated!==null?(Wa(n),n.flags|=128,null):(a&n.child.childLanes)!==0?zg(t,n,a):(Wa(n),t=ma(t,n,a),t!==null?t.sibling:null);Wa(n);break;case 19:var u=(t.flags&128)!==0;if(o=(a&n.childLanes)!==0,o||(ar(t,n,a,!1),o=(a&n.childLanes)!==0),u){if(o)return kg(t,n,a);n.flags|=128}if(u=n.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),he(cn,cn.current),o)break;return null;case 22:return n.lanes=0,Ug(t,n,a,n.pendingProps);case 24:ka(n,mn,t.memoizedState.cache)}return ma(t,n,a)}function Vg(t,n,a){if(t!==null)if(t.memoizedProps!==n.pendingProps)_n=!0;else{if(!Bf(t,a)&&(n.flags&128)===0)return _n=!1,KS(t,n,a);_n=(t.flags&131072)!==0}else _n=!1,Ot&&(n.flags&1048576)!==0&&Sm(n,uo,n.index);switch(n.lanes=0,n.tag){case 16:e:{var o=n.pendingProps;if(t=Ts(n.elementType),n.type=t,typeof t=="function")Vu(t)?(o=Cs(t,o),n.tag=1,n=Fg(null,n,t,o,a)):(n.tag=0,n=Df(null,n,t,o,a));else{if(t!=null){var u=t.$$typeof;if(u===w){n.tag=11,n=Ng(null,n,t,o,a);break e}else if(u===I){n.tag=14,n=Dg(null,n,t,o,a);break e}}throw n=k(t)||t,Error(s(306,n,""))}}return n;case 0:return Df(t,n,n.type,n.pendingProps,a);case 1:return o=n.type,u=Cs(o,n.pendingProps),Fg(t,n,o,u,a);case 3:e:{if(ve(n,n.stateNode.containerInfo),t===null)throw Error(s(387));o=n.pendingProps;var d=n.memoizedState;u=d.element,af(t,n),xo(n,o,null,a);var b=n.memoizedState;if(o=b.cache,ka(n,mn,o),o!==d.cache&&Qu(n,[mn],a,!0),vo(),o=b.element,d.isDehydrated)if(d={element:o,isDehydrated:!1,cache:b.cache},n.updateQueue.baseState=d,n.memoizedState=d,n.flags&256){n=Bg(t,n,o,a);break e}else if(o!==u){u=yi(Error(s(424)),n),fo(u),n=Bg(t,n,o,a);break e}else for(t=n.stateNode.containerInfo,t.nodeType===9?t=t.body:t=t.nodeName==="HTML"?t.ownerDocument.body:t,en=Ai(t.firstChild),Cn=n,Ot=!0,za=null,Ei=!0,a=Um(n,null,o,a),n.child=a;a;)a.flags=a.flags&-3|4096,a=a.sibling;else{if(ys(),o===u){n=ma(t,n,a);break e}Dn(t,n,o,a)}n=n.child}return n;case 26:return ql(t,n),t===null?(a=$0(n.type,null,n.pendingProps,null))?n.memoizedState=a:Ot||(a=n.type,t=n.pendingProps,o=cc(Oe.current).createElement(a),o[dn]=n,o[wn]=t,Ln(o,a,t),hn(o),n.stateNode=o):n.memoizedState=$0(n.type,t.memoizedProps,n.pendingProps,t.memoizedState),null;case 27:return nt(n),t===null&&Ot&&(o=n.stateNode=Z0(n.type,n.pendingProps,Oe.current),Cn=n,Ei=!0,u=en,es(n.type)?(_d=u,en=Ai(o.firstChild)):en=u),Dn(t,n,n.pendingProps.children,a),ql(t,n),t===null&&(n.flags|=4194304),n.child;case 5:return t===null&&Ot&&((u=o=en)&&(o=Ty(o,n.type,n.pendingProps,Ei),o!==null?(n.stateNode=o,Cn=n,en=Ai(o.firstChild),Ei=!1,u=!0):u=!1),u||Ha(n)),nt(n),u=n.type,d=n.pendingProps,b=t!==null?t.memoizedProps:null,o=d.children,dd(u,d)?o=null:b!==null&&dd(u,b)&&(n.flags|=32),n.memoizedState!==null&&(u=ff(t,n,HS,null,null,a),zo._currentValue=u),ql(t,n),Dn(t,n,o,a),n.child;case 6:return t===null&&Ot&&((t=a=en)&&(a=Ay(a,n.pendingProps,Ei),a!==null?(n.stateNode=a,Cn=n,en=null,t=!0):t=!1),t||Ha(n)),null;case 13:return zg(t,n,a);case 4:return ve(n,n.stateNode.containerInfo),o=n.pendingProps,t===null?n.child=Rs(n,null,o,a):Dn(t,n,o,a),n.child;case 11:return Ng(t,n,n.type,n.pendingProps,a);case 7:return Dn(t,n,n.pendingProps,a),n.child;case 8:return Dn(t,n,n.pendingProps.children,a),n.child;case 12:return Dn(t,n,n.pendingProps.children,a),n.child;case 10:return o=n.pendingProps,ka(n,n.type,o.value),Dn(t,n,o.children,a),n.child;case 9:return u=n.type._context,o=n.pendingProps.children,bs(n),u=Nn(u),o=o(u),n.flags|=1,Dn(t,n,o,a),n.child;case 14:return Dg(t,n,n.type,n.pendingProps,a);case 15:return Lg(t,n,n.type,n.pendingProps,a);case 19:return kg(t,n,a);case 31:return jS(t,n,a);case 22:return Ug(t,n,a,n.pendingProps);case 24:return bs(n),o=Nn(mn),t===null?(u=ef(),u===null&&(u=Jt,d=Ju(),u.pooledCache=d,d.refCount++,d!==null&&(u.pooledCacheLanes|=a),u=d),n.memoizedState={parent:o,cache:u},nf(n),ka(n,mn,u)):((t.lanes&a)!==0&&(af(t,n),xo(n,null,null,a),vo()),u=t.memoizedState,d=n.memoizedState,u.parent!==o?(u={parent:o,cache:o},n.memoizedState=u,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=u),ka(n,mn,o)):(o=d.cache,ka(n,mn,o),o!==u.cache&&Qu(n,[mn],a,!0))),Dn(t,n,n.pendingProps.children,a),n.child;case 29:throw n.pendingProps}throw Error(s(156,n.tag))}function ga(t){t.flags|=4}function zf(t,n,a,o,u){if((n=(t.mode&32)!==0)&&(n=!1),n){if(t.flags|=16777216,(u&335544128)===u)if(t.stateNode.complete)t.flags|=8192;else if(m0())t.flags|=8192;else throw As=Dl,tf}else t.flags&=-16777217}function Gg(t,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!a_(n))if(m0())t.flags|=8192;else throw As=Dl,tf}function jl(t,n){n!==null&&(t.flags|=4),t.flags&16384&&(n=t.tag!==22?Ae():536870912,t.lanes|=n,gr|=n)}function To(t,n){if(!Ot)switch(t.tailMode){case"hidden":n=t.tail;for(var a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t.tail=null:a.sibling=null;break;case"collapsed":a=t.tail;for(var o=null;a!==null;)a.alternate!==null&&(o=a),a=a.sibling;o===null?n||t.tail===null?t.tail=null:t.tail.sibling=null:o.sibling=null}}function tn(t){var n=t.alternate!==null&&t.alternate.child===t.child,a=0,o=0;if(n)for(var u=t.child;u!==null;)a|=u.lanes|u.childLanes,o|=u.subtreeFlags&65011712,o|=u.flags&65011712,u.return=t,u=u.sibling;else for(u=t.child;u!==null;)a|=u.lanes|u.childLanes,o|=u.subtreeFlags,o|=u.flags,u.return=t,u=u.sibling;return t.subtreeFlags|=o,t.childLanes=a,n}function ZS(t,n,a){var o=n.pendingProps;switch(qu(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return tn(n),null;case 1:return tn(n),null;case 3:return a=n.stateNode,o=null,t!==null&&(o=t.memoizedState.cache),n.memoizedState.cache!==o&&(n.flags|=2048),da(mn),Ce(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(t===null||t.child===null)&&(ir(n)?ga(n):t===null||t.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,ju())),tn(n),null;case 26:var u=n.type,d=n.memoizedState;return t===null?(ga(n),d!==null?(tn(n),Gg(n,d)):(tn(n),zf(n,u,null,o,a))):d?d!==t.memoizedState?(ga(n),tn(n),Gg(n,d)):(tn(n),n.flags&=-16777217):(t=t.memoizedProps,t!==o&&ga(n),tn(n),zf(n,u,t,o,a)),null;case 27:if(Se(n),a=Oe.current,u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==o&&ga(n);else{if(!o){if(n.stateNode===null)throw Error(s(166));return tn(n),null}t=be.current,ir(n)?Mm(n):(t=Z0(u,o,a),n.stateNode=t,ga(n))}return tn(n),null;case 5:if(Se(n),u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==o&&ga(n);else{if(!o){if(n.stateNode===null)throw Error(s(166));return tn(n),null}if(d=be.current,ir(n))Mm(n);else{var b=cc(Oe.current);switch(d){case 1:d=b.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:d=b.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":d=b.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":d=b.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":d=b.createElement("div"),d.innerHTML="<script><\/script>",d=d.removeChild(d.firstChild);break;case"select":d=typeof o.is=="string"?b.createElement("select",{is:o.is}):b.createElement("select"),o.multiple?d.multiple=!0:o.size&&(d.size=o.size);break;default:d=typeof o.is=="string"?b.createElement(u,{is:o.is}):b.createElement(u)}}d[dn]=n,d[wn]=o;e:for(b=n.child;b!==null;){if(b.tag===5||b.tag===6)d.appendChild(b.stateNode);else if(b.tag!==4&&b.tag!==27&&b.child!==null){b.child.return=b,b=b.child;continue}if(b===n)break e;for(;b.sibling===null;){if(b.return===null||b.return===n)break e;b=b.return}b.sibling.return=b.return,b=b.sibling}n.stateNode=d;e:switch(Ln(d,u,o),u){case"button":case"input":case"select":case"textarea":o=!!o.autoFocus;break e;case"img":o=!0;break e;default:o=!1}o&&ga(n)}}return tn(n),zf(n,n.type,t===null?null:t.memoizedProps,n.pendingProps,a),null;case 6:if(t&&n.stateNode!=null)t.memoizedProps!==o&&ga(n);else{if(typeof o!="string"&&n.stateNode===null)throw Error(s(166));if(t=Oe.current,ir(n)){if(t=n.stateNode,a=n.memoizedProps,o=null,u=Cn,u!==null)switch(u.tag){case 27:case 5:o=u.memoizedProps}t[dn]=n,t=!!(t.nodeValue===a||o!==null&&o.suppressHydrationWarning===!0||z0(t.nodeValue,a)),t||Ha(n,!0)}else t=cc(t).createTextNode(o),t[dn]=n,n.stateNode=t}return tn(n),null;case 31:if(a=n.memoizedState,t===null||t.memoizedState!==null){if(o=ir(n),a!==null){if(t===null){if(!o)throw Error(s(318));if(t=n.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(557));t[dn]=n}else ys(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;tn(n),t=!1}else a=ju(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=a),t=!0;if(!t)return n.flags&256?(fi(n),n):(fi(n),null);if((n.flags&128)!==0)throw Error(s(558))}return tn(n),null;case 13:if(o=n.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(u=ir(n),o!==null&&o.dehydrated!==null){if(t===null){if(!u)throw Error(s(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(s(317));u[dn]=n}else ys(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;tn(n),u=!1}else u=ju(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=u),u=!0;if(!u)return n.flags&256?(fi(n),n):(fi(n),null)}return fi(n),(n.flags&128)!==0?(n.lanes=a,n):(a=o!==null,t=t!==null&&t.memoizedState!==null,a&&(o=n.child,u=null,o.alternate!==null&&o.alternate.memoizedState!==null&&o.alternate.memoizedState.cachePool!==null&&(u=o.alternate.memoizedState.cachePool.pool),d=null,o.memoizedState!==null&&o.memoizedState.cachePool!==null&&(d=o.memoizedState.cachePool.pool),d!==u&&(o.flags|=2048)),a!==t&&a&&(n.child.flags|=8192),jl(n,n.updateQueue),tn(n),null);case 4:return Ce(),t===null&&od(n.stateNode.containerInfo),tn(n),null;case 10:return da(n.type),tn(n),null;case 19:if(J(cn),o=n.memoizedState,o===null)return tn(n),null;if(u=(n.flags&128)!==0,d=o.rendering,d===null)if(u)To(o,!1);else{if(rn!==0||t!==null&&(t.flags&128)!==0)for(t=n.child;t!==null;){if(d=Pl(t),d!==null){for(n.flags|=128,To(o,!1),t=d.updateQueue,n.updateQueue=t,jl(n,t),n.subtreeFlags=0,t=a,a=n.child;a!==null;)_m(a,t),a=a.sibling;return he(cn,cn.current&1|2),Ot&&ua(n,o.treeForkCount),n.child}t=t.sibling}o.tail!==null&&Et()>$l&&(n.flags|=128,u=!0,To(o,!1),n.lanes=4194304)}else{if(!u)if(t=Pl(d),t!==null){if(n.flags|=128,u=!0,t=t.updateQueue,n.updateQueue=t,jl(n,t),To(o,!0),o.tail===null&&o.tailMode==="hidden"&&!d.alternate&&!Ot)return tn(n),null}else 2*Et()-o.renderingStartTime>$l&&a!==536870912&&(n.flags|=128,u=!0,To(o,!1),n.lanes=4194304);o.isBackwards?(d.sibling=n.child,n.child=d):(t=o.last,t!==null?t.sibling=d:n.child=d,o.last=d)}return o.tail!==null?(t=o.tail,o.rendering=t,o.tail=t.sibling,o.renderingStartTime=Et(),t.sibling=null,a=cn.current,he(cn,u?a&1|2:a&1),Ot&&ua(n,o.treeForkCount),t):(tn(n),null);case 22:case 23:return fi(n),lf(),o=n.memoizedState!==null,t!==null?t.memoizedState!==null!==o&&(n.flags|=8192):o&&(n.flags|=8192),o?(a&536870912)!==0&&(n.flags&128)===0&&(tn(n),n.subtreeFlags&6&&(n.flags|=8192)):tn(n),a=n.updateQueue,a!==null&&jl(n,a.retryQueue),a=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),o=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(o=n.memoizedState.cachePool.pool),o!==a&&(n.flags|=2048),t!==null&&J(Es),null;case 24:return a=null,t!==null&&(a=t.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),da(mn),tn(n),null;case 25:return null;case 30:return null}throw Error(s(156,n.tag))}function QS(t,n){switch(qu(n),n.tag){case 1:return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 3:return da(mn),Ce(),t=n.flags,(t&65536)!==0&&(t&128)===0?(n.flags=t&-65537|128,n):null;case 26:case 27:case 5:return Se(n),null;case 31:if(n.memoizedState!==null){if(fi(n),n.alternate===null)throw Error(s(340));ys()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 13:if(fi(n),t=n.memoizedState,t!==null&&t.dehydrated!==null){if(n.alternate===null)throw Error(s(340));ys()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 19:return J(cn),null;case 4:return Ce(),null;case 10:return da(n.type),null;case 22:case 23:return fi(n),lf(),t!==null&&J(Es),t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 24:return da(mn),null;case 25:return null;default:return null}}function Xg(t,n){switch(qu(n),n.tag){case 3:da(mn),Ce();break;case 26:case 27:case 5:Se(n);break;case 4:Ce();break;case 31:n.memoizedState!==null&&fi(n);break;case 13:fi(n);break;case 19:J(cn);break;case 10:da(n.type);break;case 22:case 23:fi(n),lf(),t!==null&&J(Es);break;case 24:da(mn)}}function Ao(t,n){try{var a=n.updateQueue,o=a!==null?a.lastEffect:null;if(o!==null){var u=o.next;a=u;do{if((a.tag&t)===t){o=void 0;var d=a.create,b=a.inst;o=d(),b.destroy=o}a=a.next}while(a!==u)}}catch(L){Wt(n,n.return,L)}}function Ya(t,n,a){try{var o=n.updateQueue,u=o!==null?o.lastEffect:null;if(u!==null){var d=u.next;o=d;do{if((o.tag&t)===t){var b=o.inst,L=b.destroy;if(L!==void 0){b.destroy=void 0,u=n;var V=a,fe=L;try{fe()}catch(ye){Wt(u,V,ye)}}}o=o.next}while(o!==d)}}catch(ye){Wt(n,n.return,ye)}}function Wg(t){var n=t.updateQueue;if(n!==null){var a=t.stateNode;try{Pm(n,a)}catch(o){Wt(t,t.return,o)}}}function qg(t,n,a){a.props=Cs(t.type,t.memoizedProps),a.state=t.memoizedState;try{a.componentWillUnmount()}catch(o){Wt(t,n,o)}}function Ro(t,n){try{var a=t.ref;if(a!==null){switch(t.tag){case 26:case 27:case 5:var o=t.stateNode;break;case 30:o=t.stateNode;break;default:o=t.stateNode}typeof a=="function"?t.refCleanup=a(o):a.current=o}}catch(u){Wt(t,n,u)}}function ji(t,n){var a=t.ref,o=t.refCleanup;if(a!==null)if(typeof o=="function")try{o()}catch(u){Wt(t,n,u)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(u){Wt(t,n,u)}else a.current=null}function Yg(t){var n=t.type,a=t.memoizedProps,o=t.stateNode;try{e:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&o.focus();break e;case"img":a.src?o.src=a.src:a.srcSet&&(o.srcset=a.srcSet)}}catch(u){Wt(t,t.return,u)}}function Hf(t,n,a){try{var o=t.stateNode;xy(o,t.type,a,n),o[wn]=n}catch(u){Wt(t,t.return,u)}}function jg(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&es(t.type)||t.tag===4}function kf(t){e:for(;;){for(;t.sibling===null;){if(t.return===null||jg(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&es(t.type)||t.flags&2||t.child===null||t.tag===4)continue e;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function Vf(t,n,a){var o=t.tag;if(o===5||o===6)t=t.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(t,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(t),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=xi));else if(o!==4&&(o===27&&es(t.type)&&(a=t.stateNode,n=null),t=t.child,t!==null))for(Vf(t,n,a),t=t.sibling;t!==null;)Vf(t,n,a),t=t.sibling}function Kl(t,n,a){var o=t.tag;if(o===5||o===6)t=t.stateNode,n?a.insertBefore(t,n):a.appendChild(t);else if(o!==4&&(o===27&&es(t.type)&&(a=t.stateNode),t=t.child,t!==null))for(Kl(t,n,a),t=t.sibling;t!==null;)Kl(t,n,a),t=t.sibling}function Kg(t){var n=t.stateNode,a=t.memoizedProps;try{for(var o=t.type,u=n.attributes;u.length;)n.removeAttributeNode(u[0]);Ln(n,o,a),n[dn]=t,n[wn]=a}catch(d){Wt(t,t.return,d)}}var _a=!1,vn=!1,Gf=!1,Zg=typeof WeakSet=="function"?WeakSet:Set,En=null;function JS(t,n){if(t=t.containerInfo,ud=gc,t=lm(t),Pu(t)){if("selectionStart"in t)var a={start:t.selectionStart,end:t.selectionEnd};else e:{a=(a=t.ownerDocument)&&a.defaultView||window;var o=a.getSelection&&a.getSelection();if(o&&o.rangeCount!==0){a=o.anchorNode;var u=o.anchorOffset,d=o.focusNode;o=o.focusOffset;try{a.nodeType,d.nodeType}catch{a=null;break e}var b=0,L=-1,V=-1,fe=0,ye=0,Te=t,de=null;t:for(;;){for(var _e;Te!==a||u!==0&&Te.nodeType!==3||(L=b+u),Te!==d||o!==0&&Te.nodeType!==3||(V=b+o),Te.nodeType===3&&(b+=Te.nodeValue.length),(_e=Te.firstChild)!==null;)de=Te,Te=_e;for(;;){if(Te===t)break t;if(de===a&&++fe===u&&(L=b),de===d&&++ye===o&&(V=b),(_e=Te.nextSibling)!==null)break;Te=de,de=Te.parentNode}Te=_e}a=L===-1||V===-1?null:{start:L,end:V}}else a=null}a=a||{start:0,end:0}}else a=null;for(fd={focusedElem:t,selectionRange:a},gc=!1,En=n;En!==null;)if(n=En,t=n.child,(n.subtreeFlags&1028)!==0&&t!==null)t.return=n,En=t;else for(;En!==null;){switch(n=En,d=n.alternate,t=n.flags,n.tag){case 0:if((t&4)!==0&&(t=n.updateQueue,t=t!==null?t.events:null,t!==null))for(a=0;a<t.length;a++)u=t[a],u.ref.impl=u.nextImpl;break;case 11:case 15:break;case 1:if((t&1024)!==0&&d!==null){t=void 0,a=n,u=d.memoizedProps,d=d.memoizedState,o=a.stateNode;try{var Qe=Cs(a.type,u);t=o.getSnapshotBeforeUpdate(Qe,d),o.__reactInternalSnapshotBeforeUpdate=t}catch(ct){Wt(a,a.return,ct)}}break;case 3:if((t&1024)!==0){if(t=n.stateNode.containerInfo,a=t.nodeType,a===9)pd(t);else if(a===1)switch(t.nodeName){case"HEAD":case"HTML":case"BODY":pd(t);break;default:t.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if((t&1024)!==0)throw Error(s(163))}if(t=n.sibling,t!==null){t.return=n.return,En=t;break}En=n.return}}function Qg(t,n,a){var o=a.flags;switch(a.tag){case 0:case 11:case 15:xa(t,a),o&4&&Ao(5,a);break;case 1:if(xa(t,a),o&4)if(t=a.stateNode,n===null)try{t.componentDidMount()}catch(b){Wt(a,a.return,b)}else{var u=Cs(a.type,n.memoizedProps);n=n.memoizedState;try{t.componentDidUpdate(u,n,t.__reactInternalSnapshotBeforeUpdate)}catch(b){Wt(a,a.return,b)}}o&64&&Wg(a),o&512&&Ro(a,a.return);break;case 3:if(xa(t,a),o&64&&(t=a.updateQueue,t!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{Pm(t,n)}catch(b){Wt(a,a.return,b)}}break;case 27:n===null&&o&4&&Kg(a);case 26:case 5:xa(t,a),n===null&&o&4&&Yg(a),o&512&&Ro(a,a.return);break;case 12:xa(t,a);break;case 31:xa(t,a),o&4&&e0(t,a);break;case 13:xa(t,a),o&4&&t0(t,a),o&64&&(t=a.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(a=oy.bind(null,a),Ry(t,a))));break;case 22:if(o=a.memoizedState!==null||_a,!o){n=n!==null&&n.memoizedState!==null||vn,u=_a;var d=vn;_a=o,(vn=n)&&!d?Sa(t,a,(a.subtreeFlags&8772)!==0):xa(t,a),_a=u,vn=d}break;case 30:break;default:xa(t,a)}}function Jg(t){var n=t.alternate;n!==null&&(t.alternate=null,Jg(n)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(n=t.stateNode,n!==null&&Oa(n)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var an=null,Jn=!1;function va(t,n,a){for(a=a.child;a!==null;)$g(t,n,a),a=a.sibling}function $g(t,n,a){if(Z&&typeof Z.onCommitFiberUnmount=="function")try{Z.onCommitFiberUnmount(ge,a)}catch{}switch(a.tag){case 26:vn||ji(a,n),va(t,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:vn||ji(a,n);var o=an,u=Jn;es(a.type)&&(an=a.stateNode,Jn=!1),va(t,n,a),Io(a.stateNode),an=o,Jn=u;break;case 5:vn||ji(a,n);case 6:if(o=an,u=Jn,an=null,va(t,n,a),an=o,Jn=u,an!==null)if(Jn)try{(an.nodeType===9?an.body:an.nodeName==="HTML"?an.ownerDocument.body:an).removeChild(a.stateNode)}catch(d){Wt(a,n,d)}else try{an.removeChild(a.stateNode)}catch(d){Wt(a,n,d)}break;case 18:an!==null&&(Jn?(t=an,W0(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.stateNode),Er(t)):W0(an,a.stateNode));break;case 4:o=an,u=Jn,an=a.stateNode.containerInfo,Jn=!0,va(t,n,a),an=o,Jn=u;break;case 0:case 11:case 14:case 15:Ya(2,a,n),vn||Ya(4,a,n),va(t,n,a);break;case 1:vn||(ji(a,n),o=a.stateNode,typeof o.componentWillUnmount=="function"&&qg(a,n,o)),va(t,n,a);break;case 21:va(t,n,a);break;case 22:vn=(o=vn)||a.memoizedState!==null,va(t,n,a),vn=o;break;default:va(t,n,a)}}function e0(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{Er(t)}catch(a){Wt(n,n.return,a)}}}function t0(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{Er(t)}catch(a){Wt(n,n.return,a)}}function $S(t){switch(t.tag){case 31:case 13:case 19:var n=t.stateNode;return n===null&&(n=t.stateNode=new Zg),n;case 22:return t=t.stateNode,n=t._retryCache,n===null&&(n=t._retryCache=new Zg),n;default:throw Error(s(435,t.tag))}}function Zl(t,n){var a=$S(t);n.forEach(function(o){if(!a.has(o)){a.add(o);var u=ly.bind(null,t,o);o.then(u,u)}})}function $n(t,n){var a=n.deletions;if(a!==null)for(var o=0;o<a.length;o++){var u=a[o],d=t,b=n,L=b;e:for(;L!==null;){switch(L.tag){case 27:if(es(L.type)){an=L.stateNode,Jn=!1;break e}break;case 5:an=L.stateNode,Jn=!1;break e;case 3:case 4:an=L.stateNode.containerInfo,Jn=!0;break e}L=L.return}if(an===null)throw Error(s(160));$g(d,b,u),an=null,Jn=!1,d=u.alternate,d!==null&&(d.return=null),u.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)n0(n,t),n=n.sibling}var Ui=null;function n0(t,n){var a=t.alternate,o=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:$n(n,t),ei(t),o&4&&(Ya(3,t,t.return),Ao(3,t),Ya(5,t,t.return));break;case 1:$n(n,t),ei(t),o&512&&(vn||a===null||ji(a,a.return)),o&64&&_a&&(t=t.updateQueue,t!==null&&(o=t.callbacks,o!==null&&(a=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=a===null?o:a.concat(o))));break;case 26:var u=Ui;if($n(n,t),ei(t),o&512&&(vn||a===null||ji(a,a.return)),o&4){var d=a!==null?a.memoizedState:null;if(o=t.memoizedState,a===null)if(o===null)if(t.stateNode===null){e:{o=t.type,a=t.memoizedProps,u=u.ownerDocument||u;t:switch(o){case"title":d=u.getElementsByTagName("title")[0],(!d||d[Ua]||d[dn]||d.namespaceURI==="http://www.w3.org/2000/svg"||d.hasAttribute("itemprop"))&&(d=u.createElement(o),u.head.insertBefore(d,u.querySelector("head > title"))),Ln(d,o,a),d[dn]=t,hn(d),o=d;break e;case"link":var b=n_("link","href",u).get(o+(a.href||""));if(b){for(var L=0;L<b.length;L++)if(d=b[L],d.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&d.getAttribute("rel")===(a.rel==null?null:a.rel)&&d.getAttribute("title")===(a.title==null?null:a.title)&&d.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){b.splice(L,1);break t}}d=u.createElement(o),Ln(d,o,a),u.head.appendChild(d);break;case"meta":if(b=n_("meta","content",u).get(o+(a.content||""))){for(L=0;L<b.length;L++)if(d=b[L],d.getAttribute("content")===(a.content==null?null:""+a.content)&&d.getAttribute("name")===(a.name==null?null:a.name)&&d.getAttribute("property")===(a.property==null?null:a.property)&&d.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&d.getAttribute("charset")===(a.charSet==null?null:a.charSet)){b.splice(L,1);break t}}d=u.createElement(o),Ln(d,o,a),u.head.appendChild(d);break;default:throw Error(s(468,o))}d[dn]=t,hn(d),o=d}t.stateNode=o}else i_(u,t.type,t.stateNode);else t.stateNode=t_(u,o,t.memoizedProps);else d!==o?(d===null?a.stateNode!==null&&(a=a.stateNode,a.parentNode.removeChild(a)):d.count--,o===null?i_(u,t.type,t.stateNode):t_(u,o,t.memoizedProps)):o===null&&t.stateNode!==null&&Hf(t,t.memoizedProps,a.memoizedProps)}break;case 27:$n(n,t),ei(t),o&512&&(vn||a===null||ji(a,a.return)),a!==null&&o&4&&Hf(t,t.memoizedProps,a.memoizedProps);break;case 5:if($n(n,t),ei(t),o&512&&(vn||a===null||ji(a,a.return)),t.flags&32){u=t.stateNode;try{Gn(u,"")}catch(Qe){Wt(t,t.return,Qe)}}o&4&&t.stateNode!=null&&(u=t.memoizedProps,Hf(t,u,a!==null?a.memoizedProps:u)),o&1024&&(Gf=!0);break;case 6:if($n(n,t),ei(t),o&4){if(t.stateNode===null)throw Error(s(162));o=t.memoizedProps,a=t.stateNode;try{a.nodeValue=o}catch(Qe){Wt(t,t.return,Qe)}}break;case 3:if(dc=null,u=Ui,Ui=uc(n.containerInfo),$n(n,t),Ui=u,ei(t),o&4&&a!==null&&a.memoizedState.isDehydrated)try{Er(n.containerInfo)}catch(Qe){Wt(t,t.return,Qe)}Gf&&(Gf=!1,i0(t));break;case 4:o=Ui,Ui=uc(t.stateNode.containerInfo),$n(n,t),ei(t),Ui=o;break;case 12:$n(n,t),ei(t);break;case 31:$n(n,t),ei(t),o&4&&(o=t.updateQueue,o!==null&&(t.updateQueue=null,Zl(t,o)));break;case 13:$n(n,t),ei(t),t.child.flags&8192&&t.memoizedState!==null!=(a!==null&&a.memoizedState!==null)&&(Jl=Et()),o&4&&(o=t.updateQueue,o!==null&&(t.updateQueue=null,Zl(t,o)));break;case 22:u=t.memoizedState!==null;var V=a!==null&&a.memoizedState!==null,fe=_a,ye=vn;if(_a=fe||u,vn=ye||V,$n(n,t),vn=ye,_a=fe,ei(t),o&8192)e:for(n=t.stateNode,n._visibility=u?n._visibility&-2:n._visibility|1,u&&(a===null||V||_a||vn||Ns(t)),a=null,n=t;;){if(n.tag===5||n.tag===26){if(a===null){V=a=n;try{if(d=V.stateNode,u)b=d.style,typeof b.setProperty=="function"?b.setProperty("display","none","important"):b.display="none";else{L=V.stateNode;var Te=V.memoizedProps.style,de=Te!=null&&Te.hasOwnProperty("display")?Te.display:null;L.style.display=de==null||typeof de=="boolean"?"":(""+de).trim()}}catch(Qe){Wt(V,V.return,Qe)}}}else if(n.tag===6){if(a===null){V=n;try{V.stateNode.nodeValue=u?"":V.memoizedProps}catch(Qe){Wt(V,V.return,Qe)}}}else if(n.tag===18){if(a===null){V=n;try{var _e=V.stateNode;u?q0(_e,!0):q0(V.stateNode,!1)}catch(Qe){Wt(V,V.return,Qe)}}}else if((n.tag!==22&&n.tag!==23||n.memoizedState===null||n===t)&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break e;for(;n.sibling===null;){if(n.return===null||n.return===t)break e;a===n&&(a=null),n=n.return}a===n&&(a=null),n.sibling.return=n.return,n=n.sibling}o&4&&(o=t.updateQueue,o!==null&&(a=o.retryQueue,a!==null&&(o.retryQueue=null,Zl(t,a))));break;case 19:$n(n,t),ei(t),o&4&&(o=t.updateQueue,o!==null&&(t.updateQueue=null,Zl(t,o)));break;case 30:break;case 21:break;default:$n(n,t),ei(t)}}function ei(t){var n=t.flags;if(n&2){try{for(var a,o=t.return;o!==null;){if(jg(o)){a=o;break}o=o.return}if(a==null)throw Error(s(160));switch(a.tag){case 27:var u=a.stateNode,d=kf(t);Kl(t,d,u);break;case 5:var b=a.stateNode;a.flags&32&&(Gn(b,""),a.flags&=-33);var L=kf(t);Kl(t,L,b);break;case 3:case 4:var V=a.stateNode.containerInfo,fe=kf(t);Vf(t,fe,V);break;default:throw Error(s(161))}}catch(ye){Wt(t,t.return,ye)}t.flags&=-3}n&4096&&(t.flags&=-4097)}function i0(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var n=t;i0(n),n.tag===5&&n.flags&1024&&n.stateNode.reset(),t=t.sibling}}function xa(t,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)Qg(t,n.alternate,n),n=n.sibling}function Ns(t){for(t=t.child;t!==null;){var n=t;switch(n.tag){case 0:case 11:case 14:case 15:Ya(4,n,n.return),Ns(n);break;case 1:ji(n,n.return);var a=n.stateNode;typeof a.componentWillUnmount=="function"&&qg(n,n.return,a),Ns(n);break;case 27:Io(n.stateNode);case 26:case 5:ji(n,n.return),Ns(n);break;case 22:n.memoizedState===null&&Ns(n);break;case 30:Ns(n);break;default:Ns(n)}t=t.sibling}}function Sa(t,n,a){for(a=a&&(n.subtreeFlags&8772)!==0,n=n.child;n!==null;){var o=n.alternate,u=t,d=n,b=d.flags;switch(d.tag){case 0:case 11:case 15:Sa(u,d,a),Ao(4,d);break;case 1:if(Sa(u,d,a),o=d,u=o.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(fe){Wt(o,o.return,fe)}if(o=d,u=o.updateQueue,u!==null){var L=o.stateNode;try{var V=u.shared.hiddenCallbacks;if(V!==null)for(u.shared.hiddenCallbacks=null,u=0;u<V.length;u++)Om(V[u],L)}catch(fe){Wt(o,o.return,fe)}}a&&b&64&&Wg(d),Ro(d,d.return);break;case 27:Kg(d);case 26:case 5:Sa(u,d,a),a&&o===null&&b&4&&Yg(d),Ro(d,d.return);break;case 12:Sa(u,d,a);break;case 31:Sa(u,d,a),a&&b&4&&e0(u,d);break;case 13:Sa(u,d,a),a&&b&4&&t0(u,d);break;case 22:d.memoizedState===null&&Sa(u,d,a),Ro(d,d.return);break;case 30:break;default:Sa(u,d,a)}n=n.sibling}}function Xf(t,n){var a=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),t=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(t=n.memoizedState.cachePool.pool),t!==a&&(t!=null&&t.refCount++,a!=null&&ho(a))}function Wf(t,n){t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&ho(t))}function Oi(t,n,a,o){if(n.subtreeFlags&10256)for(n=n.child;n!==null;)a0(t,n,a,o),n=n.sibling}function a0(t,n,a,o){var u=n.flags;switch(n.tag){case 0:case 11:case 15:Oi(t,n,a,o),u&2048&&Ao(9,n);break;case 1:Oi(t,n,a,o);break;case 3:Oi(t,n,a,o),u&2048&&(t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&ho(t)));break;case 12:if(u&2048){Oi(t,n,a,o),t=n.stateNode;try{var d=n.memoizedProps,b=d.id,L=d.onPostCommit;typeof L=="function"&&L(b,n.alternate===null?"mount":"update",t.passiveEffectDuration,-0)}catch(V){Wt(n,n.return,V)}}else Oi(t,n,a,o);break;case 31:Oi(t,n,a,o);break;case 13:Oi(t,n,a,o);break;case 23:break;case 22:d=n.stateNode,b=n.alternate,n.memoizedState!==null?d._visibility&2?Oi(t,n,a,o):wo(t,n):d._visibility&2?Oi(t,n,a,o):(d._visibility|=2,hr(t,n,a,o,(n.subtreeFlags&10256)!==0||!1)),u&2048&&Xf(b,n);break;case 24:Oi(t,n,a,o),u&2048&&Wf(n.alternate,n);break;default:Oi(t,n,a,o)}}function hr(t,n,a,o,u){for(u=u&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var d=t,b=n,L=a,V=o,fe=b.flags;switch(b.tag){case 0:case 11:case 15:hr(d,b,L,V,u),Ao(8,b);break;case 23:break;case 22:var ye=b.stateNode;b.memoizedState!==null?ye._visibility&2?hr(d,b,L,V,u):wo(d,b):(ye._visibility|=2,hr(d,b,L,V,u)),u&&fe&2048&&Xf(b.alternate,b);break;case 24:hr(d,b,L,V,u),u&&fe&2048&&Wf(b.alternate,b);break;default:hr(d,b,L,V,u)}n=n.sibling}}function wo(t,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=t,o=n,u=o.flags;switch(o.tag){case 22:wo(a,o),u&2048&&Xf(o.alternate,o);break;case 24:wo(a,o),u&2048&&Wf(o.alternate,o);break;default:wo(a,o)}n=n.sibling}}var Co=8192;function pr(t,n,a){if(t.subtreeFlags&Co)for(t=t.child;t!==null;)s0(t,n,a),t=t.sibling}function s0(t,n,a){switch(t.tag){case 26:pr(t,n,a),t.flags&Co&&t.memoizedState!==null&&zy(a,Ui,t.memoizedState,t.memoizedProps);break;case 5:pr(t,n,a);break;case 3:case 4:var o=Ui;Ui=uc(t.stateNode.containerInfo),pr(t,n,a),Ui=o;break;case 22:t.memoizedState===null&&(o=t.alternate,o!==null&&o.memoizedState!==null?(o=Co,Co=16777216,pr(t,n,a),Co=o):pr(t,n,a));break;default:pr(t,n,a)}}function r0(t){var n=t.alternate;if(n!==null&&(t=n.child,t!==null)){n.child=null;do n=t.sibling,t.sibling=null,t=n;while(t!==null)}}function No(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var o=n[a];En=o,l0(o,t)}r0(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)o0(t),t=t.sibling}function o0(t){switch(t.tag){case 0:case 11:case 15:No(t),t.flags&2048&&Ya(9,t,t.return);break;case 3:No(t);break;case 12:No(t);break;case 22:var n=t.stateNode;t.memoizedState!==null&&n._visibility&2&&(t.return===null||t.return.tag!==13)?(n._visibility&=-3,Ql(t)):No(t);break;default:No(t)}}function Ql(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var o=n[a];En=o,l0(o,t)}r0(t)}for(t=t.child;t!==null;){switch(n=t,n.tag){case 0:case 11:case 15:Ya(8,n,n.return),Ql(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Ql(n));break;default:Ql(n)}t=t.sibling}}function l0(t,n){for(;En!==null;){var a=En;switch(a.tag){case 0:case 11:case 15:Ya(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var o=a.memoizedState.cachePool.pool;o!=null&&o.refCount++}break;case 24:ho(a.memoizedState.cache)}if(o=a.child,o!==null)o.return=a,En=o;else e:for(a=t;En!==null;){o=En;var u=o.sibling,d=o.return;if(Jg(o),o===a){En=null;break e}if(u!==null){u.return=d,En=u;break e}En=d}}}var ey={getCacheForType:function(t){var n=Nn(mn),a=n.data.get(t);return a===void 0&&(a=t(),n.data.set(t,a)),a},cacheSignal:function(){return Nn(mn).controller.signal}},ty=typeof WeakMap=="function"?WeakMap:Map,kt=0,Jt=null,Tt=null,Ct=0,Xt=0,di=null,ja=!1,mr=!1,qf=!1,ya=0,rn=0,Ka=0,Ds=0,Yf=0,hi=0,gr=0,Do=null,ti=null,jf=!1,Jl=0,c0=0,$l=1/0,ec=null,Za=null,yn=0,Qa=null,_r=null,Ma=0,Kf=0,Zf=null,u0=null,Lo=0,Qf=null;function pi(){return(kt&2)!==0&&Ct!==0?Ct&-Ct:B.T!==null?id():$r()}function f0(){if(hi===0)if((Ct&536870912)===0||Ot){var t=ut;ut<<=1,(ut&3932160)===0&&(ut=262144),hi=t}else hi=536870912;return t=ui.current,t!==null&&(t.flags|=32),hi}function ni(t,n,a){(t===Jt&&(Xt===2||Xt===9)||t.cancelPendingCommit!==null)&&(vr(t,0),Ja(t,Ct,hi,!1)),je(t,a),((kt&2)===0||t!==Jt)&&(t===Jt&&((kt&2)===0&&(Ds|=a),rn===4&&Ja(t,Ct,hi,!1)),Ki(t))}function d0(t,n,a){if((kt&6)!==0)throw Error(s(327));var o=!a&&(n&127)===0&&(n&t.expiredLanes)===0||Ie(t,n),u=o?ay(t,n):$f(t,n,!0),d=o;do{if(u===0){mr&&!o&&Ja(t,n,0,!1);break}else{if(a=t.current.alternate,d&&!ny(a)){u=$f(t,n,!1),d=!1;continue}if(u===2){if(d=n,t.errorRecoveryDisabledLanes&d)var b=0;else b=t.pendingLanes&-536870913,b=b!==0?b:b&536870912?536870912:0;if(b!==0){n=b;e:{var L=t;u=Do;var V=L.current.memoizedState.isDehydrated;if(V&&(vr(L,b).flags|=256),b=$f(L,b,!1),b!==2){if(qf&&!V){L.errorRecoveryDisabledLanes|=d,Ds|=d,u=4;break e}d=ti,ti=u,d!==null&&(ti===null?ti=d:ti.push.apply(ti,d))}u=b}if(d=!1,u!==2)continue}}if(u===1){vr(t,0),Ja(t,n,0,!0);break}e:{switch(o=t,d=u,d){case 0:case 1:throw Error(s(345));case 4:if((n&4194048)!==n)break;case 6:Ja(o,n,hi,!ja);break e;case 2:ti=null;break;case 3:case 5:break;default:throw Error(s(329))}if((n&62914560)===n&&(u=Jl+300-Et(),10<u)){if(Ja(o,n,hi,!ja),xe(o,0,!0)!==0)break e;Ma=n,o.timeoutHandle=G0(h0.bind(null,o,a,ti,ec,jf,n,hi,Ds,gr,ja,d,"Throttled",-0,0),u);break e}h0(o,a,ti,ec,jf,n,hi,Ds,gr,ja,d,null,-0,0)}}break}while(!0);Ki(t)}function h0(t,n,a,o,u,d,b,L,V,fe,ye,Te,de,_e){if(t.timeoutHandle=-1,Te=n.subtreeFlags,Te&8192||(Te&16785408)===16785408){Te={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:xi},s0(n,d,Te);var Qe=(d&62914560)===d?Jl-Et():(d&4194048)===d?c0-Et():0;if(Qe=Hy(Te,Qe),Qe!==null){Ma=d,t.cancelPendingCommit=Qe(y0.bind(null,t,n,d,a,o,u,b,L,V,ye,Te,null,de,_e)),Ja(t,d,b,!fe);return}}y0(t,n,d,a,o,u,b,L,V)}function ny(t){for(var n=t;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var o=0;o<a.length;o++){var u=a[o],d=u.getSnapshot;u=u.value;try{if(!li(d(),u))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function Ja(t,n,a,o){n&=~Yf,n&=~Ds,t.suspendedLanes|=n,t.pingedLanes&=~n,o&&(t.warmLanes|=n),o=t.expirationTimes;for(var u=n;0<u;){var d=31-Pe(u),b=1<<d;o[d]=-1,u&=~b}a!==0&&Ut(t,a,n)}function tc(){return(kt&6)===0?(Uo(0),!1):!0}function Jf(){if(Tt!==null){if(Xt===0)var t=Tt.return;else t=Tt,fa=Ms=null,pf(t),lr=null,mo=0,t=Tt;for(;t!==null;)Xg(t.alternate,t),t=t.return;Tt=null}}function vr(t,n){var a=t.timeoutHandle;a!==-1&&(t.timeoutHandle=-1,My(a)),a=t.cancelPendingCommit,a!==null&&(t.cancelPendingCommit=null,a()),Ma=0,Jf(),Jt=t,Tt=a=ca(t.current,null),Ct=n,Xt=0,di=null,ja=!1,mr=Ie(t,n),qf=!1,gr=hi=Yf=Ds=Ka=rn=0,ti=Do=null,jf=!1,(n&8)!==0&&(n|=n&32);var o=t.entangledLanes;if(o!==0)for(t=t.entanglements,o&=n;0<o;){var u=31-Pe(o),d=1<<u;n|=t[u],o&=~d}return ya=n,Ml(),a}function p0(t,n){gt=null,B.H=bo,n===or||n===Nl?(n=Nm(),Xt=3):n===tf?(n=Nm(),Xt=4):Xt=n===Nf?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,di=n,Tt===null&&(rn=1,Xl(t,yi(n,t.current)))}function m0(){var t=ui.current;return t===null?!0:(Ct&4194048)===Ct?Ti===null:(Ct&62914560)===Ct||(Ct&536870912)!==0?t===Ti:!1}function g0(){var t=B.H;return B.H=bo,t===null?bo:t}function _0(){var t=B.A;return B.A=ey,t}function nc(){rn=4,ja||(Ct&4194048)!==Ct&&ui.current!==null||(mr=!0),(Ka&134217727)===0&&(Ds&134217727)===0||Jt===null||Ja(Jt,Ct,hi,!1)}function $f(t,n,a){var o=kt;kt|=2;var u=g0(),d=_0();(Jt!==t||Ct!==n)&&(ec=null,vr(t,n)),n=!1;var b=rn;e:do try{if(Xt!==0&&Tt!==null){var L=Tt,V=di;switch(Xt){case 8:Jf(),b=6;break e;case 3:case 2:case 9:case 6:ui.current===null&&(n=!0);var fe=Xt;if(Xt=0,di=null,xr(t,L,V,fe),a&&mr){b=0;break e}break;default:fe=Xt,Xt=0,di=null,xr(t,L,V,fe)}}iy(),b=rn;break}catch(ye){p0(t,ye)}while(!0);return n&&t.shellSuspendCounter++,fa=Ms=null,kt=o,B.H=u,B.A=d,Tt===null&&(Jt=null,Ct=0,Ml()),b}function iy(){for(;Tt!==null;)v0(Tt)}function ay(t,n){var a=kt;kt|=2;var o=g0(),u=_0();Jt!==t||Ct!==n?(ec=null,$l=Et()+500,vr(t,n)):mr=Ie(t,n);e:do try{if(Xt!==0&&Tt!==null){n=Tt;var d=di;t:switch(Xt){case 1:Xt=0,di=null,xr(t,n,d,1);break;case 2:case 9:if(wm(d)){Xt=0,di=null,x0(n);break}n=function(){Xt!==2&&Xt!==9||Jt!==t||(Xt=7),Ki(t)},d.then(n,n);break e;case 3:Xt=7;break e;case 4:Xt=5;break e;case 7:wm(d)?(Xt=0,di=null,x0(n)):(Xt=0,di=null,xr(t,n,d,7));break;case 5:var b=null;switch(Tt.tag){case 26:b=Tt.memoizedState;case 5:case 27:var L=Tt;if(b?a_(b):L.stateNode.complete){Xt=0,di=null;var V=L.sibling;if(V!==null)Tt=V;else{var fe=L.return;fe!==null?(Tt=fe,ic(fe)):Tt=null}break t}}Xt=0,di=null,xr(t,n,d,5);break;case 6:Xt=0,di=null,xr(t,n,d,6);break;case 8:Jf(),rn=6;break e;default:throw Error(s(462))}}sy();break}catch(ye){p0(t,ye)}while(!0);return fa=Ms=null,B.H=o,B.A=u,kt=a,Tt!==null?0:(Jt=null,Ct=0,Ml(),rn)}function sy(){for(;Tt!==null&&!dt();)v0(Tt)}function v0(t){var n=Vg(t.alternate,t,ya);t.memoizedProps=t.pendingProps,n===null?ic(t):Tt=n}function x0(t){var n=t,a=n.alternate;switch(n.tag){case 15:case 0:n=Ig(a,n,n.pendingProps,n.type,void 0,Ct);break;case 11:n=Ig(a,n,n.pendingProps,n.type.render,n.ref,Ct);break;case 5:pf(n);default:Xg(a,n),n=Tt=_m(n,ya),n=Vg(a,n,ya)}t.memoizedProps=t.pendingProps,n===null?ic(t):Tt=n}function xr(t,n,a,o){fa=Ms=null,pf(n),lr=null,mo=0;var u=n.return;try{if(YS(t,u,n,a,Ct)){rn=1,Xl(t,yi(a,t.current)),Tt=null;return}}catch(d){if(u!==null)throw Tt=u,d;rn=1,Xl(t,yi(a,t.current)),Tt=null;return}n.flags&32768?(Ot||o===1?t=!0:mr||(Ct&536870912)!==0?t=!1:(ja=t=!0,(o===2||o===9||o===3||o===6)&&(o=ui.current,o!==null&&o.tag===13&&(o.flags|=16384))),S0(n,t)):ic(n)}function ic(t){var n=t;do{if((n.flags&32768)!==0){S0(n,ja);return}t=n.return;var a=ZS(n.alternate,n,ya);if(a!==null){Tt=a;return}if(n=n.sibling,n!==null){Tt=n;return}Tt=n=t}while(n!==null);rn===0&&(rn=5)}function S0(t,n){do{var a=QS(t.alternate,t);if(a!==null){a.flags&=32767,Tt=a;return}if(a=t.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(t=t.sibling,t!==null)){Tt=t;return}Tt=t=a}while(t!==null);rn=6,Tt=null}function y0(t,n,a,o,u,d,b,L,V){t.cancelPendingCommit=null;do ac();while(yn!==0);if((kt&6)!==0)throw Error(s(327));if(n!==null){if(n===t.current)throw Error(s(177));if(d=n.lanes|n.childLanes,d|=Hu,Vt(t,a,d,b,L,V),t===Jt&&(Tt=Jt=null,Ct=0),_r=n,Qa=t,Ma=a,Kf=d,Zf=u,u0=o,(n.subtreeFlags&10256)!==0||(n.flags&10256)!==0?(t.callbackNode=null,t.callbackPriority=0,cy($,function(){return A0(),null})):(t.callbackNode=null,t.callbackPriority=0),o=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||o){o=B.T,B.T=null,u=H.p,H.p=2,b=kt,kt|=4;try{JS(t,n,a)}finally{kt=b,H.p=u,B.T=o}}yn=1,M0(),b0(),E0()}}function M0(){if(yn===1){yn=0;var t=Qa,n=_r,a=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||a){a=B.T,B.T=null;var o=H.p;H.p=2;var u=kt;kt|=4;try{n0(n,t);var d=fd,b=lm(t.containerInfo),L=d.focusedElem,V=d.selectionRange;if(b!==L&&L&&L.ownerDocument&&om(L.ownerDocument.documentElement,L)){if(V!==null&&Pu(L)){var fe=V.start,ye=V.end;if(ye===void 0&&(ye=fe),"selectionStart"in L)L.selectionStart=fe,L.selectionEnd=Math.min(ye,L.value.length);else{var Te=L.ownerDocument||document,de=Te&&Te.defaultView||window;if(de.getSelection){var _e=de.getSelection(),Qe=L.textContent.length,ct=Math.min(V.start,Qe),Kt=V.end===void 0?ct:Math.min(V.end,Qe);!_e.extend&&ct>Kt&&(b=Kt,Kt=ct,ct=b);var ee=rm(L,ct),j=rm(L,Kt);if(ee&&j&&(_e.rangeCount!==1||_e.anchorNode!==ee.node||_e.anchorOffset!==ee.offset||_e.focusNode!==j.node||_e.focusOffset!==j.offset)){var ue=Te.createRange();ue.setStart(ee.node,ee.offset),_e.removeAllRanges(),ct>Kt?(_e.addRange(ue),_e.extend(j.node,j.offset)):(ue.setEnd(j.node,j.offset),_e.addRange(ue))}}}}for(Te=[],_e=L;_e=_e.parentNode;)_e.nodeType===1&&Te.push({element:_e,left:_e.scrollLeft,top:_e.scrollTop});for(typeof L.focus=="function"&&L.focus(),L=0;L<Te.length;L++){var Ee=Te[L];Ee.element.scrollLeft=Ee.left,Ee.element.scrollTop=Ee.top}}gc=!!ud,fd=ud=null}finally{kt=u,H.p=o,B.T=a}}t.current=n,yn=2}}function b0(){if(yn===2){yn=0;var t=Qa,n=_r,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=B.T,B.T=null;var o=H.p;H.p=2;var u=kt;kt|=4;try{Qg(t,n.alternate,n)}finally{kt=u,H.p=o,B.T=a}}yn=3}}function E0(){if(yn===4||yn===3){yn=0,q();var t=Qa,n=_r,a=Ma,o=u0;(n.subtreeFlags&10256)!==0||(n.flags&10256)!==0?yn=5:(yn=0,_r=Qa=null,T0(t,t.pendingLanes));var u=t.pendingLanes;if(u===0&&(Za=null),Jr(a),n=n.stateNode,Z&&typeof Z.onCommitFiberRoot=="function")try{Z.onCommitFiberRoot(ge,n,void 0,(n.current.flags&128)===128)}catch{}if(o!==null){n=B.T,u=H.p,H.p=2,B.T=null;try{for(var d=t.onRecoverableError,b=0;b<o.length;b++){var L=o[b];d(L.value,{componentStack:L.stack})}}finally{B.T=n,H.p=u}}(Ma&3)!==0&&ac(),Ki(t),u=t.pendingLanes,(a&261930)!==0&&(u&42)!==0?t===Qf?Lo++:(Lo=0,Qf=t):Lo=0,Uo(0)}}function T0(t,n){(t.pooledCacheLanes&=n)===0&&(n=t.pooledCache,n!=null&&(t.pooledCache=null,ho(n)))}function ac(){return M0(),b0(),E0(),A0()}function A0(){if(yn!==5)return!1;var t=Qa,n=Kf;Kf=0;var a=Jr(Ma),o=B.T,u=H.p;try{H.p=32>a?32:a,B.T=null,a=Zf,Zf=null;var d=Qa,b=Ma;if(yn=0,_r=Qa=null,Ma=0,(kt&6)!==0)throw Error(s(331));var L=kt;if(kt|=4,o0(d.current),a0(d,d.current,b,a),kt=L,Uo(0,!1),Z&&typeof Z.onPostCommitFiberRoot=="function")try{Z.onPostCommitFiberRoot(ge,d)}catch{}return!0}finally{H.p=u,B.T=o,T0(t,n)}}function R0(t,n,a){n=yi(a,n),n=Cf(t.stateNode,n,2),t=Xa(t,n,2),t!==null&&(je(t,2),Ki(t))}function Wt(t,n,a){if(t.tag===3)R0(t,t,a);else for(;n!==null;){if(n.tag===3){R0(n,t,a);break}else if(n.tag===1){var o=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof o.componentDidCatch=="function"&&(Za===null||!Za.has(o))){t=yi(a,t),a=wg(2),o=Xa(n,a,2),o!==null&&(Cg(a,o,n,t),je(o,2),Ki(o));break}}n=n.return}}function ed(t,n,a){var o=t.pingCache;if(o===null){o=t.pingCache=new ty;var u=new Set;o.set(n,u)}else u=o.get(n),u===void 0&&(u=new Set,o.set(n,u));u.has(a)||(qf=!0,u.add(a),t=ry.bind(null,t,n,a),n.then(t,t))}function ry(t,n,a){var o=t.pingCache;o!==null&&o.delete(n),t.pingedLanes|=t.suspendedLanes&a,t.warmLanes&=~a,Jt===t&&(Ct&a)===a&&(rn===4||rn===3&&(Ct&62914560)===Ct&&300>Et()-Jl?(kt&2)===0&&vr(t,0):Yf|=a,gr===Ct&&(gr=0)),Ki(t)}function w0(t,n){n===0&&(n=Ae()),t=xs(t,n),t!==null&&(je(t,n),Ki(t))}function oy(t){var n=t.memoizedState,a=0;n!==null&&(a=n.retryLane),w0(t,a)}function ly(t,n){var a=0;switch(t.tag){case 31:case 13:var o=t.stateNode,u=t.memoizedState;u!==null&&(a=u.retryLane);break;case 19:o=t.stateNode;break;case 22:o=t.stateNode._retryCache;break;default:throw Error(s(314))}o!==null&&o.delete(n),w0(t,a)}function cy(t,n){return Zt(t,n)}var sc=null,Sr=null,td=!1,rc=!1,nd=!1,$a=0;function Ki(t){t!==Sr&&t.next===null&&(Sr===null?sc=Sr=t:Sr=Sr.next=t),rc=!0,td||(td=!0,fy())}function Uo(t,n){if(!nd&&rc){nd=!0;do for(var a=!1,o=sc;o!==null;){if(t!==0){var u=o.pendingLanes;if(u===0)var d=0;else{var b=o.suspendedLanes,L=o.pingedLanes;d=(1<<31-Pe(42|t)+1)-1,d&=u&~(b&~L),d=d&201326741?d&201326741|1:d?d|2:0}d!==0&&(a=!0,L0(o,d))}else d=Ct,d=xe(o,o===Jt?d:0,o.cancelPendingCommit!==null||o.timeoutHandle!==-1),(d&3)===0||Ie(o,d)||(a=!0,L0(o,d));o=o.next}while(a);nd=!1}}function uy(){C0()}function C0(){rc=td=!1;var t=0;$a!==0&&yy()&&(t=$a);for(var n=Et(),a=null,o=sc;o!==null;){var u=o.next,d=N0(o,n);d===0?(o.next=null,a===null?sc=u:a.next=u,u===null&&(Sr=a)):(a=o,(t!==0||(d&3)!==0)&&(rc=!0)),o=u}yn!==0&&yn!==5||Uo(t),$a!==0&&($a=0)}function N0(t,n){for(var a=t.suspendedLanes,o=t.pingedLanes,u=t.expirationTimes,d=t.pendingLanes&-62914561;0<d;){var b=31-Pe(d),L=1<<b,V=u[b];V===-1?((L&a)===0||(L&o)!==0)&&(u[b]=He(L,n)):V<=n&&(t.expiredLanes|=L),d&=~L}if(n=Jt,a=Ct,a=xe(t,t===n?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),o=t.callbackNode,a===0||t===n&&(Xt===2||Xt===9)||t.cancelPendingCommit!==null)return o!==null&&o!==null&&ze(o),t.callbackNode=null,t.callbackPriority=0;if((a&3)===0||Ie(t,a)){if(n=a&-a,n===t.callbackPriority)return n;switch(o!==null&&ze(o),Jr(a)){case 2:case 8:a=T;break;case 32:a=$;break;case 268435456:a=me;break;default:a=$}return o=D0.bind(null,t),a=Zt(a,o),t.callbackPriority=n,t.callbackNode=a,n}return o!==null&&o!==null&&ze(o),t.callbackPriority=2,t.callbackNode=null,2}function D0(t,n){if(yn!==0&&yn!==5)return t.callbackNode=null,t.callbackPriority=0,null;var a=t.callbackNode;if(ac()&&t.callbackNode!==a)return null;var o=Ct;return o=xe(t,t===Jt?o:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),o===0?null:(d0(t,o,n),N0(t,Et()),t.callbackNode!=null&&t.callbackNode===a?D0.bind(null,t):null)}function L0(t,n){if(ac())return null;d0(t,n,!0)}function fy(){by(function(){(kt&6)!==0?Zt(z,uy):C0()})}function id(){if($a===0){var t=sr;t===0&&(t=it,it<<=1,(it&261888)===0&&(it=256)),$a=t}return $a}function U0(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:Di(""+t)}function O0(t,n){var a=n.ownerDocument.createElement("input");return a.name=n.name,a.value=n.value,t.id&&a.setAttribute("form",t.id),n.parentNode.insertBefore(a,n),t=new FormData(t),a.parentNode.removeChild(a),t}function dy(t,n,a,o,u){if(n==="submit"&&a&&a.stateNode===u){var d=U0((u[wn]||null).action),b=o.submitter;b&&(n=(n=b[wn]||null)?U0(n.formAction):b.getAttribute("formAction"),n!==null&&(d=n,b=null));var L=new vl("action","action",null,o,u);t.push({event:L,listeners:[{instance:null,listener:function(){if(o.defaultPrevented){if($a!==0){var V=b?O0(u,b):new FormData(u);bf(a,{pending:!0,data:V,method:u.method,action:d},null,V)}}else typeof d=="function"&&(L.preventDefault(),V=b?O0(u,b):new FormData(u),bf(a,{pending:!0,data:V,method:u.method,action:d},d,V))},currentTarget:u}]})}}for(var ad=0;ad<zu.length;ad++){var sd=zu[ad],hy=sd.toLowerCase(),py=sd[0].toUpperCase()+sd.slice(1);Li(hy,"on"+py)}Li(fm,"onAnimationEnd"),Li(dm,"onAnimationIteration"),Li(hm,"onAnimationStart"),Li("dblclick","onDoubleClick"),Li("focusin","onFocus"),Li("focusout","onBlur"),Li(NS,"onTransitionRun"),Li(DS,"onTransitionStart"),Li(LS,"onTransitionCancel"),Li(pm,"onTransitionEnd"),Y("onMouseEnter",["mouseout","mouseover"]),Y("onMouseLeave",["mouseout","mouseover"]),Y("onPointerEnter",["pointerout","pointerover"]),Y("onPointerLeave",["pointerout","pointerover"]),C("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),C("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),C("onBeforeInput",["compositionend","keypress","textInput","paste"]),C("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),C("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),C("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Oo="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),my=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Oo));function P0(t,n){n=(n&4)!==0;for(var a=0;a<t.length;a++){var o=t[a],u=o.event;o=o.listeners;e:{var d=void 0;if(n)for(var b=o.length-1;0<=b;b--){var L=o[b],V=L.instance,fe=L.currentTarget;if(L=L.listener,V!==d&&u.isPropagationStopped())break e;d=L,u.currentTarget=fe;try{d(u)}catch(ye){yl(ye)}u.currentTarget=null,d=V}else for(b=0;b<o.length;b++){if(L=o[b],V=L.instance,fe=L.currentTarget,L=L.listener,V!==d&&u.isPropagationStopped())break e;d=L,u.currentTarget=fe;try{d(u)}catch(ye){yl(ye)}u.currentTarget=null,d=V}}}}function At(t,n){var a=n[hs];a===void 0&&(a=n[hs]=new Set);var o=t+"__bubble";a.has(o)||(I0(n,t,2,!1),a.add(o))}function rd(t,n,a){var o=0;n&&(o|=4),I0(a,t,o,n)}var oc="_reactListening"+Math.random().toString(36).slice(2);function od(t){if(!t[oc]){t[oc]=!0,pl.forEach(function(a){a!=="selectionchange"&&(my.has(a)||rd(a,!1,t),rd(a,!0,t))});var n=t.nodeType===9?t:t.ownerDocument;n===null||n[oc]||(n[oc]=!0,rd("selectionchange",!1,n))}}function I0(t,n,a,o){switch(f_(n)){case 2:var u=Gy;break;case 8:u=Xy;break;default:u=Md}a=u.bind(null,n,a,t),u=void 0,!Au||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(u=!0),o?u!==void 0?t.addEventListener(n,a,{capture:!0,passive:u}):t.addEventListener(n,a,!0):u!==void 0?t.addEventListener(n,a,{passive:u}):t.addEventListener(n,a,!1)}function ld(t,n,a,o,u){var d=o;if((n&1)===0&&(n&2)===0&&o!==null)e:for(;;){if(o===null)return;var b=o.tag;if(b===3||b===4){var L=o.stateNode.containerInfo;if(L===u)break;if(b===4)for(b=o.return;b!==null;){var V=b.tag;if((V===3||V===4)&&b.stateNode.containerInfo===u)return;b=b.return}for(;L!==null;){if(b=ra(L),b===null)return;if(V=b.tag,V===5||V===6||V===26||V===27){o=d=b;continue e}L=L.parentNode}}o=o.return}kp(function(){var fe=d,ye=Eu(a),Te=[];e:{var de=mm.get(t);if(de!==void 0){var _e=vl,Qe=t;switch(t){case"keypress":if(gl(a)===0)break e;case"keydown":case"keyup":_e=lS;break;case"focusin":Qe="focus",_e=Nu;break;case"focusout":Qe="blur",_e=Nu;break;case"beforeblur":case"afterblur":_e=Nu;break;case"click":if(a.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":_e=Xp;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":_e=Zx;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":_e=fS;break;case fm:case dm:case hm:_e=$x;break;case pm:_e=hS;break;case"scroll":case"scrollend":_e=jx;break;case"wheel":_e=mS;break;case"copy":case"cut":case"paste":_e=tS;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":_e=qp;break;case"toggle":case"beforetoggle":_e=_S}var ct=(n&4)!==0,Kt=!ct&&(t==="scroll"||t==="scrollend"),ee=ct?de!==null?de+"Capture":null:de;ct=[];for(var j=fe,ue;j!==null;){var Ee=j;if(ue=Ee.stateNode,Ee=Ee.tag,Ee!==5&&Ee!==26&&Ee!==27||ue===null||ee===null||(Ee=to(j,ee),Ee!=null&&ct.push(Po(j,Ee,ue))),Kt)break;j=j.return}0<ct.length&&(de=new _e(de,Qe,null,a,ye),Te.push({event:de,listeners:ct}))}}if((n&7)===0){e:{if(de=t==="mouseover"||t==="pointerover",_e=t==="mouseout"||t==="pointerout",de&&a!==bu&&(Qe=a.relatedTarget||a.fromElement)&&(ra(Qe)||Qe[Zn]))break e;if((_e||de)&&(de=ye.window===ye?ye:(de=ye.ownerDocument)?de.defaultView||de.parentWindow:window,_e?(Qe=a.relatedTarget||a.toElement,_e=fe,Qe=Qe?ra(Qe):null,Qe!==null&&(Kt=c(Qe),ct=Qe.tag,Qe!==Kt||ct!==5&&ct!==27&&ct!==6)&&(Qe=null)):(_e=null,Qe=fe),_e!==Qe)){if(ct=Xp,Ee="onMouseLeave",ee="onMouseEnter",j="mouse",(t==="pointerout"||t==="pointerover")&&(ct=qp,Ee="onPointerLeave",ee="onPointerEnter",j="pointer"),Kt=_e==null?de:ms(_e),ue=Qe==null?de:ms(Qe),de=new ct(Ee,j+"leave",_e,a,ye),de.target=Kt,de.relatedTarget=ue,Ee=null,ra(ye)===fe&&(ct=new ct(ee,j+"enter",Qe,a,ye),ct.target=ue,ct.relatedTarget=Kt,Ee=ct),Kt=Ee,_e&&Qe)t:{for(ct=gy,ee=_e,j=Qe,ue=0,Ee=ee;Ee;Ee=ct(Ee))ue++;Ee=0;for(var at=j;at;at=ct(at))Ee++;for(;0<ue-Ee;)ee=ct(ee),ue--;for(;0<Ee-ue;)j=ct(j),Ee--;for(;ue--;){if(ee===j||j!==null&&ee===j.alternate){ct=ee;break t}ee=ct(ee),j=ct(j)}ct=null}else ct=null;_e!==null&&F0(Te,de,_e,ct,!1),Qe!==null&&Kt!==null&&F0(Te,Kt,Qe,ct,!0)}}e:{if(de=fe?ms(fe):window,_e=de.nodeName&&de.nodeName.toLowerCase(),_e==="select"||_e==="input"&&de.type==="file")var Ft=em;else if(Jp(de))if(tm)Ft=RS;else{Ft=TS;var tt=ES}else _e=de.nodeName,!_e||_e.toLowerCase()!=="input"||de.type!=="checkbox"&&de.type!=="radio"?fe&&vi(fe.elementType)&&(Ft=em):Ft=AS;if(Ft&&(Ft=Ft(t,fe))){$p(Te,Ft,a,ye);break e}tt&&tt(t,de,fe),t==="focusout"&&fe&&de.type==="number"&&fe.memoizedProps.value!=null&&Sn(de,"number",de.value)}switch(tt=fe?ms(fe):window,t){case"focusin":(Jp(tt)||tt.contentEditable==="true")&&(Qs=tt,Iu=fe,co=null);break;case"focusout":co=Iu=Qs=null;break;case"mousedown":Fu=!0;break;case"contextmenu":case"mouseup":case"dragend":Fu=!1,cm(Te,a,ye);break;case"selectionchange":if(CS)break;case"keydown":case"keyup":cm(Te,a,ye)}var vt;if(Lu)e:{switch(t){case"compositionstart":var Nt="onCompositionStart";break e;case"compositionend":Nt="onCompositionEnd";break e;case"compositionupdate":Nt="onCompositionUpdate";break e}Nt=void 0}else Zs?Zp(t,a)&&(Nt="onCompositionEnd"):t==="keydown"&&a.keyCode===229&&(Nt="onCompositionStart");Nt&&(Yp&&a.locale!=="ko"&&(Zs||Nt!=="onCompositionStart"?Nt==="onCompositionEnd"&&Zs&&(vt=Vp()):(Fa=ye,Ru="value"in Fa?Fa.value:Fa.textContent,Zs=!0)),tt=lc(fe,Nt),0<tt.length&&(Nt=new Wp(Nt,t,null,a,ye),Te.push({event:Nt,listeners:tt}),vt?Nt.data=vt:(vt=Qp(a),vt!==null&&(Nt.data=vt)))),(vt=xS?SS(t,a):yS(t,a))&&(Nt=lc(fe,"onBeforeInput"),0<Nt.length&&(tt=new Wp("onBeforeInput","beforeinput",null,a,ye),Te.push({event:tt,listeners:Nt}),tt.data=vt)),dy(Te,t,fe,a,ye)}P0(Te,n)})}function Po(t,n,a){return{instance:t,listener:n,currentTarget:a}}function lc(t,n){for(var a=n+"Capture",o=[];t!==null;){var u=t,d=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||d===null||(u=to(t,a),u!=null&&o.unshift(Po(t,u,d)),u=to(t,n),u!=null&&o.push(Po(t,u,d))),t.tag===3)return o;t=t.return}return[]}function gy(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function F0(t,n,a,o,u){for(var d=n._reactName,b=[];a!==null&&a!==o;){var L=a,V=L.alternate,fe=L.stateNode;if(L=L.tag,V!==null&&V===o)break;L!==5&&L!==26&&L!==27||fe===null||(V=fe,u?(fe=to(a,d),fe!=null&&b.unshift(Po(a,fe,V))):u||(fe=to(a,d),fe!=null&&b.push(Po(a,fe,V)))),a=a.return}b.length!==0&&t.push({event:n,listeners:b})}var _y=/\r\n?/g,vy=/\u0000|\uFFFD/g;function B0(t){return(typeof t=="string"?t:""+t).replace(_y,`
`).replace(vy,"")}function z0(t,n){return n=B0(n),B0(t)===n}function jt(t,n,a,o,u,d){switch(a){case"children":typeof o=="string"?n==="body"||n==="textarea"&&o===""||Gn(t,o):(typeof o=="number"||typeof o=="bigint")&&n!=="body"&&Gn(t,""+o);break;case"className":Fe(t,"class",o);break;case"tabIndex":Fe(t,"tabindex",o);break;case"dir":case"role":case"viewBox":case"width":case"height":Fe(t,a,o);break;case"style":nn(t,o,d);break;case"data":if(n!=="object"){Fe(t,"data",o);break}case"src":case"href":if(o===""&&(n!=="a"||a!=="href")){t.removeAttribute(a);break}if(o==null||typeof o=="function"||typeof o=="symbol"||typeof o=="boolean"){t.removeAttribute(a);break}o=Di(""+o),t.setAttribute(a,o);break;case"action":case"formAction":if(typeof o=="function"){t.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof d=="function"&&(a==="formAction"?(n!=="input"&&jt(t,n,"name",u.name,u,null),jt(t,n,"formEncType",u.formEncType,u,null),jt(t,n,"formMethod",u.formMethod,u,null),jt(t,n,"formTarget",u.formTarget,u,null)):(jt(t,n,"encType",u.encType,u,null),jt(t,n,"method",u.method,u,null),jt(t,n,"target",u.target,u,null)));if(o==null||typeof o=="symbol"||typeof o=="boolean"){t.removeAttribute(a);break}o=Di(""+o),t.setAttribute(a,o);break;case"onClick":o!=null&&(t.onclick=xi);break;case"onScroll":o!=null&&At("scroll",t);break;case"onScrollEnd":o!=null&&At("scrollend",t);break;case"dangerouslySetInnerHTML":if(o!=null){if(typeof o!="object"||!("__html"in o))throw Error(s(61));if(a=o.__html,a!=null){if(u.children!=null)throw Error(s(60));t.innerHTML=a}}break;case"multiple":t.multiple=o&&typeof o!="function"&&typeof o!="symbol";break;case"muted":t.muted=o&&typeof o!="function"&&typeof o!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(o==null||typeof o=="function"||typeof o=="boolean"||typeof o=="symbol"){t.removeAttribute("xlink:href");break}a=Di(""+o),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":o!=null&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,""+o):t.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":o&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,""):t.removeAttribute(a);break;case"capture":case"download":o===!0?t.setAttribute(a,""):o!==!1&&o!=null&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,o):t.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":o!=null&&typeof o!="function"&&typeof o!="symbol"&&!isNaN(o)&&1<=o?t.setAttribute(a,o):t.removeAttribute(a);break;case"rowSpan":case"start":o==null||typeof o=="function"||typeof o=="symbol"||isNaN(o)?t.removeAttribute(a):t.setAttribute(a,o);break;case"popover":At("beforetoggle",t),At("toggle",t),qe(t,"popover",o);break;case"xlinkActuate":Xe(t,"http://www.w3.org/1999/xlink","xlink:actuate",o);break;case"xlinkArcrole":Xe(t,"http://www.w3.org/1999/xlink","xlink:arcrole",o);break;case"xlinkRole":Xe(t,"http://www.w3.org/1999/xlink","xlink:role",o);break;case"xlinkShow":Xe(t,"http://www.w3.org/1999/xlink","xlink:show",o);break;case"xlinkTitle":Xe(t,"http://www.w3.org/1999/xlink","xlink:title",o);break;case"xlinkType":Xe(t,"http://www.w3.org/1999/xlink","xlink:type",o);break;case"xmlBase":Xe(t,"http://www.w3.org/XML/1998/namespace","xml:base",o);break;case"xmlLang":Xe(t,"http://www.w3.org/XML/1998/namespace","xml:lang",o);break;case"xmlSpace":Xe(t,"http://www.w3.org/XML/1998/namespace","xml:space",o);break;case"is":qe(t,"is",o);break;case"innerText":case"textContent":break;default:(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")&&(a=qt.get(a)||a,qe(t,a,o))}}function cd(t,n,a,o,u,d){switch(a){case"style":nn(t,o,d);break;case"dangerouslySetInnerHTML":if(o!=null){if(typeof o!="object"||!("__html"in o))throw Error(s(61));if(a=o.__html,a!=null){if(u.children!=null)throw Error(s(60));t.innerHTML=a}}break;case"children":typeof o=="string"?Gn(t,o):(typeof o=="number"||typeof o=="bigint")&&Gn(t,""+o);break;case"onScroll":o!=null&&At("scroll",t);break;case"onScrollEnd":o!=null&&At("scrollend",t);break;case"onClick":o!=null&&(t.onclick=xi);break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":break;case"innerText":case"textContent":break;default:if(!eo.hasOwnProperty(a))e:{if(a[0]==="o"&&a[1]==="n"&&(u=a.endsWith("Capture"),n=a.slice(2,u?a.length-7:void 0),d=t[wn]||null,d=d!=null?d[a]:null,typeof d=="function"&&t.removeEventListener(n,d,u),typeof o=="function")){typeof d!="function"&&d!==null&&(a in t?t[a]=null:t.hasAttribute(a)&&t.removeAttribute(a)),t.addEventListener(n,o,u);break e}a in t?t[a]=o:o===!0?t.setAttribute(a,""):qe(t,a,o)}}}function Ln(t,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":At("error",t),At("load",t);var o=!1,u=!1,d;for(d in a)if(a.hasOwnProperty(d)){var b=a[d];if(b!=null)switch(d){case"src":o=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:jt(t,n,d,b,a,null)}}u&&jt(t,n,"srcSet",a.srcSet,a,null),o&&jt(t,n,"src",a.src,a,null);return;case"input":At("invalid",t);var L=d=b=u=null,V=null,fe=null;for(o in a)if(a.hasOwnProperty(o)){var ye=a[o];if(ye!=null)switch(o){case"name":u=ye;break;case"type":b=ye;break;case"checked":V=ye;break;case"defaultChecked":fe=ye;break;case"value":d=ye;break;case"defaultValue":L=ye;break;case"children":case"dangerouslySetInnerHTML":if(ye!=null)throw Error(s(137,n));break;default:jt(t,n,o,ye,a,null)}}Ye(t,d,L,V,fe,b,u,!1);return;case"select":At("invalid",t),o=b=d=null;for(u in a)if(a.hasOwnProperty(u)&&(L=a[u],L!=null))switch(u){case"value":d=L;break;case"defaultValue":b=L;break;case"multiple":o=L;default:jt(t,n,u,L,a,null)}n=d,a=b,t.multiple=!!o,n!=null?yt(t,!!o,n,!1):a!=null&&yt(t,!!o,a,!0);return;case"textarea":At("invalid",t),d=u=o=null;for(b in a)if(a.hasOwnProperty(b)&&(L=a[b],L!=null))switch(b){case"value":o=L;break;case"defaultValue":u=L;break;case"children":d=L;break;case"dangerouslySetInnerHTML":if(L!=null)throw Error(s(91));break;default:jt(t,n,b,L,a,null)}oi(t,o,u,d);return;case"option":for(V in a)a.hasOwnProperty(V)&&(o=a[V],o!=null)&&(V==="selected"?t.selected=o&&typeof o!="function"&&typeof o!="symbol":jt(t,n,V,o,a,null));return;case"dialog":At("beforetoggle",t),At("toggle",t),At("cancel",t),At("close",t);break;case"iframe":case"object":At("load",t);break;case"video":case"audio":for(o=0;o<Oo.length;o++)At(Oo[o],t);break;case"image":At("error",t),At("load",t);break;case"details":At("toggle",t);break;case"embed":case"source":case"link":At("error",t),At("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(fe in a)if(a.hasOwnProperty(fe)&&(o=a[fe],o!=null))switch(fe){case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:jt(t,n,fe,o,a,null)}return;default:if(vi(n)){for(ye in a)a.hasOwnProperty(ye)&&(o=a[ye],o!==void 0&&cd(t,n,ye,o,a,void 0));return}}for(L in a)a.hasOwnProperty(L)&&(o=a[L],o!=null&&jt(t,n,L,o,a,null))}function xy(t,n,a,o){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,d=null,b=null,L=null,V=null,fe=null,ye=null;for(_e in a){var Te=a[_e];if(a.hasOwnProperty(_e)&&Te!=null)switch(_e){case"checked":break;case"value":break;case"defaultValue":V=Te;default:o.hasOwnProperty(_e)||jt(t,n,_e,null,o,Te)}}for(var de in o){var _e=o[de];if(Te=a[de],o.hasOwnProperty(de)&&(_e!=null||Te!=null))switch(de){case"type":d=_e;break;case"name":u=_e;break;case"checked":fe=_e;break;case"defaultChecked":ye=_e;break;case"value":b=_e;break;case"defaultValue":L=_e;break;case"children":case"dangerouslySetInnerHTML":if(_e!=null)throw Error(s(137,n));break;default:_e!==Te&&jt(t,n,de,_e,o,Te)}}pn(t,b,L,V,fe,ye,d,u);return;case"select":_e=b=L=de=null;for(d in a)if(V=a[d],a.hasOwnProperty(d)&&V!=null)switch(d){case"value":break;case"multiple":_e=V;default:o.hasOwnProperty(d)||jt(t,n,d,null,o,V)}for(u in o)if(d=o[u],V=a[u],o.hasOwnProperty(u)&&(d!=null||V!=null))switch(u){case"value":de=d;break;case"defaultValue":L=d;break;case"multiple":b=d;default:d!==V&&jt(t,n,u,d,o,V)}n=L,a=b,o=_e,de!=null?yt(t,!!a,de,!1):!!o!=!!a&&(n!=null?yt(t,!!a,n,!0):yt(t,!!a,a?[]:"",!1));return;case"textarea":_e=de=null;for(L in a)if(u=a[L],a.hasOwnProperty(L)&&u!=null&&!o.hasOwnProperty(L))switch(L){case"value":break;case"children":break;default:jt(t,n,L,null,o,u)}for(b in o)if(u=o[b],d=a[b],o.hasOwnProperty(b)&&(u!=null||d!=null))switch(b){case"value":de=u;break;case"defaultValue":_e=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(s(91));break;default:u!==d&&jt(t,n,b,u,o,d)}Vn(t,de,_e);return;case"option":for(var Qe in a)de=a[Qe],a.hasOwnProperty(Qe)&&de!=null&&!o.hasOwnProperty(Qe)&&(Qe==="selected"?t.selected=!1:jt(t,n,Qe,null,o,de));for(V in o)de=o[V],_e=a[V],o.hasOwnProperty(V)&&de!==_e&&(de!=null||_e!=null)&&(V==="selected"?t.selected=de&&typeof de!="function"&&typeof de!="symbol":jt(t,n,V,de,o,_e));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var ct in a)de=a[ct],a.hasOwnProperty(ct)&&de!=null&&!o.hasOwnProperty(ct)&&jt(t,n,ct,null,o,de);for(fe in o)if(de=o[fe],_e=a[fe],o.hasOwnProperty(fe)&&de!==_e&&(de!=null||_e!=null))switch(fe){case"children":case"dangerouslySetInnerHTML":if(de!=null)throw Error(s(137,n));break;default:jt(t,n,fe,de,o,_e)}return;default:if(vi(n)){for(var Kt in a)de=a[Kt],a.hasOwnProperty(Kt)&&de!==void 0&&!o.hasOwnProperty(Kt)&&cd(t,n,Kt,void 0,o,de);for(ye in o)de=o[ye],_e=a[ye],!o.hasOwnProperty(ye)||de===_e||de===void 0&&_e===void 0||cd(t,n,ye,de,o,_e);return}}for(var ee in a)de=a[ee],a.hasOwnProperty(ee)&&de!=null&&!o.hasOwnProperty(ee)&&jt(t,n,ee,null,o,de);for(Te in o)de=o[Te],_e=a[Te],!o.hasOwnProperty(Te)||de===_e||de==null&&_e==null||jt(t,n,Te,de,o,_e)}function H0(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function Sy(){if(typeof performance.getEntriesByType=="function"){for(var t=0,n=0,a=performance.getEntriesByType("resource"),o=0;o<a.length;o++){var u=a[o],d=u.transferSize,b=u.initiatorType,L=u.duration;if(d&&L&&H0(b)){for(b=0,L=u.responseEnd,o+=1;o<a.length;o++){var V=a[o],fe=V.startTime;if(fe>L)break;var ye=V.transferSize,Te=V.initiatorType;ye&&H0(Te)&&(V=V.responseEnd,b+=ye*(V<L?1:(L-fe)/(V-fe)))}if(--o,n+=8*(d+b)/(u.duration/1e3),t++,10<t)break}}if(0<t)return n/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var ud=null,fd=null;function cc(t){return t.nodeType===9?t:t.ownerDocument}function k0(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function V0(t,n){if(t===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&n==="foreignObject"?0:t}function dd(t,n){return t==="textarea"||t==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var hd=null;function yy(){var t=window.event;return t&&t.type==="popstate"?t===hd?!1:(hd=t,!0):(hd=null,!1)}var G0=typeof setTimeout=="function"?setTimeout:void 0,My=typeof clearTimeout=="function"?clearTimeout:void 0,X0=typeof Promise=="function"?Promise:void 0,by=typeof queueMicrotask=="function"?queueMicrotask:typeof X0<"u"?function(t){return X0.resolve(null).then(t).catch(Ey)}:G0;function Ey(t){setTimeout(function(){throw t})}function es(t){return t==="head"}function W0(t,n){var a=n,o=0;do{var u=a.nextSibling;if(t.removeChild(a),u&&u.nodeType===8)if(a=u.data,a==="/$"||a==="/&"){if(o===0){t.removeChild(u),Er(n);return}o--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")o++;else if(a==="html")Io(t.ownerDocument.documentElement);else if(a==="head"){a=t.ownerDocument.head,Io(a);for(var d=a.firstChild;d;){var b=d.nextSibling,L=d.nodeName;d[Ua]||L==="SCRIPT"||L==="STYLE"||L==="LINK"&&d.rel.toLowerCase()==="stylesheet"||a.removeChild(d),d=b}}else a==="body"&&Io(t.ownerDocument.body);a=u}while(a);Er(n)}function q0(t,n){var a=t;t=0;do{var o=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),o&&o.nodeType===8)if(a=o.data,a==="/$"){if(t===0)break;t--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||t++;a=o}while(a)}function pd(t){var n=t.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":pd(a),Oa(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}t.removeChild(a)}}function Ty(t,n,a,o){for(;t.nodeType===1;){var u=a;if(t.nodeName.toLowerCase()!==n.toLowerCase()){if(!o&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(o){if(!t[Ua])switch(n){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(d=t.getAttribute("rel"),d==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(d!==u.rel||t.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||t.getAttribute("title")!==(u.title==null?null:u.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(d=t.getAttribute("src"),(d!==(u.src==null?null:u.src)||t.getAttribute("type")!==(u.type==null?null:u.type)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&d&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(n==="input"&&t.type==="hidden"){var d=u.name==null?null:""+u.name;if(u.type==="hidden"&&t.getAttribute("name")===d)return t}else return t;if(t=Ai(t.nextSibling),t===null)break}return null}function Ay(t,n,a){if(n==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!a||(t=Ai(t.nextSibling),t===null))return null;return t}function Y0(t,n){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=Ai(t.nextSibling),t===null))return null;return t}function md(t){return t.data==="$?"||t.data==="$~"}function gd(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function Ry(t,n){var a=t.ownerDocument;if(t.data==="$~")t._reactRetry=n;else if(t.data!=="$?"||a.readyState!=="loading")n();else{var o=function(){n(),a.removeEventListener("DOMContentLoaded",o)};a.addEventListener("DOMContentLoaded",o),t._reactRetry=o}}function Ai(t){for(;t!=null;t=t.nextSibling){var n=t.nodeType;if(n===1||n===3)break;if(n===8){if(n=t.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return t}var _d=null;function j0(t){t=t.nextSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="/$"||a==="/&"){if(n===0)return Ai(t.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}t=t.nextSibling}return null}function K0(t){t=t.previousSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return t;n--}else a!=="/$"&&a!=="/&"||n++}t=t.previousSibling}return null}function Z0(t,n,a){switch(n=cc(a),t){case"html":if(t=n.documentElement,!t)throw Error(s(452));return t;case"head":if(t=n.head,!t)throw Error(s(453));return t;case"body":if(t=n.body,!t)throw Error(s(454));return t;default:throw Error(s(451))}}function Io(t){for(var n=t.attributes;n.length;)t.removeAttributeNode(n[0]);Oa(t)}var Ri=new Map,Q0=new Set;function uc(t){return typeof t.getRootNode=="function"?t.getRootNode():t.nodeType===9?t:t.ownerDocument}var ba=H.d;H.d={f:wy,r:Cy,D:Ny,C:Dy,L:Ly,m:Uy,X:Py,S:Oy,M:Iy};function wy(){var t=ba.f(),n=tc();return t||n}function Cy(t){var n=oa(t);n!==null&&n.tag===5&&n.type==="form"?pg(n):ba.r(t)}var yr=typeof document>"u"?null:document;function J0(t,n,a){var o=yr;if(o&&typeof n=="string"&&n){var u=St(n);u='link[rel="'+t+'"][href="'+u+'"]',typeof a=="string"&&(u+='[crossorigin="'+a+'"]'),Q0.has(u)||(Q0.add(u),t={rel:t,crossOrigin:a,href:n},o.querySelector(u)===null&&(n=o.createElement("link"),Ln(n,"link",t),hn(n),o.head.appendChild(n)))}}function Ny(t){ba.D(t),J0("dns-prefetch",t,null)}function Dy(t,n){ba.C(t,n),J0("preconnect",t,n)}function Ly(t,n,a){ba.L(t,n,a);var o=yr;if(o&&t&&n){var u='link[rel="preload"][as="'+St(n)+'"]';n==="image"&&a&&a.imageSrcSet?(u+='[imagesrcset="'+St(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(u+='[imagesizes="'+St(a.imageSizes)+'"]')):u+='[href="'+St(t)+'"]';var d=u;switch(n){case"style":d=Mr(t);break;case"script":d=br(t)}Ri.has(d)||(t=v({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:t,as:n},a),Ri.set(d,t),o.querySelector(u)!==null||n==="style"&&o.querySelector(Fo(d))||n==="script"&&o.querySelector(Bo(d))||(n=o.createElement("link"),Ln(n,"link",t),hn(n),o.head.appendChild(n)))}}function Uy(t,n){ba.m(t,n);var a=yr;if(a&&t){var o=n&&typeof n.as=="string"?n.as:"script",u='link[rel="modulepreload"][as="'+St(o)+'"][href="'+St(t)+'"]',d=u;switch(o){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":d=br(t)}if(!Ri.has(d)&&(t=v({rel:"modulepreload",href:t},n),Ri.set(d,t),a.querySelector(u)===null)){switch(o){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(Bo(d)))return}o=a.createElement("link"),Ln(o,"link",t),hn(o),a.head.appendChild(o)}}}function Oy(t,n,a){ba.S(t,n,a);var o=yr;if(o&&t){var u=Pa(o).hoistableStyles,d=Mr(t);n=n||"default";var b=u.get(d);if(!b){var L={loading:0,preload:null};if(b=o.querySelector(Fo(d)))L.loading=5;else{t=v({rel:"stylesheet",href:t,"data-precedence":n},a),(a=Ri.get(d))&&vd(t,a);var V=b=o.createElement("link");hn(V),Ln(V,"link",t),V._p=new Promise(function(fe,ye){V.onload=fe,V.onerror=ye}),V.addEventListener("load",function(){L.loading|=1}),V.addEventListener("error",function(){L.loading|=2}),L.loading|=4,fc(b,n,o)}b={type:"stylesheet",instance:b,count:1,state:L},u.set(d,b)}}}function Py(t,n){ba.X(t,n);var a=yr;if(a&&t){var o=Pa(a).hoistableScripts,u=br(t),d=o.get(u);d||(d=a.querySelector(Bo(u)),d||(t=v({src:t,async:!0},n),(n=Ri.get(u))&&xd(t,n),d=a.createElement("script"),hn(d),Ln(d,"link",t),a.head.appendChild(d)),d={type:"script",instance:d,count:1,state:null},o.set(u,d))}}function Iy(t,n){ba.M(t,n);var a=yr;if(a&&t){var o=Pa(a).hoistableScripts,u=br(t),d=o.get(u);d||(d=a.querySelector(Bo(u)),d||(t=v({src:t,async:!0,type:"module"},n),(n=Ri.get(u))&&xd(t,n),d=a.createElement("script"),hn(d),Ln(d,"link",t),a.head.appendChild(d)),d={type:"script",instance:d,count:1,state:null},o.set(u,d))}}function $0(t,n,a,o){var u=(u=Oe.current)?uc(u):null;if(!u)throw Error(s(446));switch(t){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(n=Mr(a.href),a=Pa(u).hoistableStyles,o=a.get(n),o||(o={type:"style",instance:null,count:0,state:null},a.set(n,o)),o):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){t=Mr(a.href);var d=Pa(u).hoistableStyles,b=d.get(t);if(b||(u=u.ownerDocument||u,b={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},d.set(t,b),(d=u.querySelector(Fo(t)))&&!d._p&&(b.instance=d,b.state.loading=5),Ri.has(t)||(a={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},Ri.set(t,a),d||Fy(u,t,a,b.state))),n&&o===null)throw Error(s(528,""));return b}if(n&&o!==null)throw Error(s(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(n=br(a),a=Pa(u).hoistableScripts,o=a.get(n),o||(o={type:"script",instance:null,count:0,state:null},a.set(n,o)),o):{type:"void",instance:null,count:0,state:null};default:throw Error(s(444,t))}}function Mr(t){return'href="'+St(t)+'"'}function Fo(t){return'link[rel="stylesheet"]['+t+"]"}function e_(t){return v({},t,{"data-precedence":t.precedence,precedence:null})}function Fy(t,n,a,o){t.querySelector('link[rel="preload"][as="style"]['+n+"]")?o.loading=1:(n=t.createElement("link"),o.preload=n,n.addEventListener("load",function(){return o.loading|=1}),n.addEventListener("error",function(){return o.loading|=2}),Ln(n,"link",a),hn(n),t.head.appendChild(n))}function br(t){return'[src="'+St(t)+'"]'}function Bo(t){return"script[async]"+t}function t_(t,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var o=t.querySelector('style[data-href~="'+St(a.href)+'"]');if(o)return n.instance=o,hn(o),o;var u=v({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return o=(t.ownerDocument||t).createElement("style"),hn(o),Ln(o,"style",u),fc(o,a.precedence,t),n.instance=o;case"stylesheet":u=Mr(a.href);var d=t.querySelector(Fo(u));if(d)return n.state.loading|=4,n.instance=d,hn(d),d;o=e_(a),(u=Ri.get(u))&&vd(o,u),d=(t.ownerDocument||t).createElement("link"),hn(d);var b=d;return b._p=new Promise(function(L,V){b.onload=L,b.onerror=V}),Ln(d,"link",o),n.state.loading|=4,fc(d,a.precedence,t),n.instance=d;case"script":return d=br(a.src),(u=t.querySelector(Bo(d)))?(n.instance=u,hn(u),u):(o=a,(u=Ri.get(d))&&(o=v({},a),xd(o,u)),t=t.ownerDocument||t,u=t.createElement("script"),hn(u),Ln(u,"link",o),t.head.appendChild(u),n.instance=u);case"void":return null;default:throw Error(s(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(o=n.instance,n.state.loading|=4,fc(o,a.precedence,t));return n.instance}function fc(t,n,a){for(var o=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=o.length?o[o.length-1]:null,d=u,b=0;b<o.length;b++){var L=o[b];if(L.dataset.precedence===n)d=L;else if(d!==u)break}d?d.parentNode.insertBefore(t,d.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(t,n.firstChild))}function vd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.title==null&&(t.title=n.title)}function xd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.integrity==null&&(t.integrity=n.integrity)}var dc=null;function n_(t,n,a){if(dc===null){var o=new Map,u=dc=new Map;u.set(a,o)}else u=dc,o=u.get(a),o||(o=new Map,u.set(a,o));if(o.has(t))return o;for(o.set(t,null),a=a.getElementsByTagName(t),u=0;u<a.length;u++){var d=a[u];if(!(d[Ua]||d[dn]||t==="link"&&d.getAttribute("rel")==="stylesheet")&&d.namespaceURI!=="http://www.w3.org/2000/svg"){var b=d.getAttribute(n)||"";b=t+b;var L=o.get(b);L?L.push(d):o.set(b,[d])}}return o}function i_(t,n,a){t=t.ownerDocument||t,t.head.insertBefore(a,n==="title"?t.querySelector("head > title"):null)}function By(t,n,a){if(a===1||n.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;return n.rel==="stylesheet"?(t=n.disabled,typeof n.precedence=="string"&&t==null):!0;case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function a_(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function zy(t,n,a,o){if(a.type==="stylesheet"&&(typeof o.media!="string"||matchMedia(o.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var u=Mr(o.href),d=n.querySelector(Fo(u));if(d){n=d._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(t.count++,t=hc.bind(t),n.then(t,t)),a.state.loading|=4,a.instance=d,hn(d);return}d=n.ownerDocument||n,o=e_(o),(u=Ri.get(u))&&vd(o,u),d=d.createElement("link"),hn(d);var b=d;b._p=new Promise(function(L,V){b.onload=L,b.onerror=V}),Ln(d,"link",o),a.instance=d}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(t.count++,a=hc.bind(t),n.addEventListener("load",a),n.addEventListener("error",a))}}var Sd=0;function Hy(t,n){return t.stylesheets&&t.count===0&&mc(t,t.stylesheets),0<t.count||0<t.imgCount?function(a){var o=setTimeout(function(){if(t.stylesheets&&mc(t,t.stylesheets),t.unsuspend){var d=t.unsuspend;t.unsuspend=null,d()}},6e4+n);0<t.imgBytes&&Sd===0&&(Sd=62500*Sy());var u=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&mc(t,t.stylesheets),t.unsuspend)){var d=t.unsuspend;t.unsuspend=null,d()}},(t.imgBytes>Sd?50:800)+n);return t.unsuspend=a,function(){t.unsuspend=null,clearTimeout(o),clearTimeout(u)}}:null}function hc(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)mc(this,this.stylesheets);else if(this.unsuspend){var t=this.unsuspend;this.unsuspend=null,t()}}}var pc=null;function mc(t,n){t.stylesheets=null,t.unsuspend!==null&&(t.count++,pc=new Map,n.forEach(ky,t),pc=null,hc.call(t))}function ky(t,n){if(!(n.state.loading&4)){var a=pc.get(t);if(a)var o=a.get(null);else{a=new Map,pc.set(t,a);for(var u=t.querySelectorAll("link[data-precedence],style[data-precedence]"),d=0;d<u.length;d++){var b=u[d];(b.nodeName==="LINK"||b.getAttribute("media")!=="not all")&&(a.set(b.dataset.precedence,b),o=b)}o&&a.set(null,o)}u=n.instance,b=u.getAttribute("data-precedence"),d=a.get(b)||o,d===o&&a.set(null,u),a.set(b,u),this.count++,o=hc.bind(this),u.addEventListener("load",o),u.addEventListener("error",o),d?d.parentNode.insertBefore(u,d.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(u,t.firstChild)),n.state.loading|=4}}var zo={$$typeof:D,Provider:null,Consumer:null,_currentValue:le,_currentValue2:le,_threadCount:0};function Vy(t,n,a,o,u,d,b,L,V){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=$e(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=$e(0),this.hiddenUpdates=$e(null),this.identifierPrefix=o,this.onUncaughtError=u,this.onCaughtError=d,this.onRecoverableError=b,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=V,this.incompleteTransitions=new Map}function s_(t,n,a,o,u,d,b,L,V,fe,ye,Te){return t=new Vy(t,n,a,b,V,fe,ye,Te,L),n=1,d===!0&&(n|=24),d=ci(3,null,null,n),t.current=d,d.stateNode=t,n=Ju(),n.refCount++,t.pooledCache=n,n.refCount++,d.memoizedState={element:o,isDehydrated:a,cache:n},nf(d),t}function r_(t){return t?(t=er,t):er}function o_(t,n,a,o,u,d){u=r_(u),o.context===null?o.context=u:o.pendingContext=u,o=Ga(n),o.payload={element:a},d=d===void 0?null:d,d!==null&&(o.callback=d),a=Xa(t,o,n),a!==null&&(ni(a,t,n),_o(a,t,n))}function l_(t,n){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var a=t.retryLane;t.retryLane=a!==0&&a<n?a:n}}function yd(t,n){l_(t,n),(t=t.alternate)&&l_(t,n)}function c_(t){if(t.tag===13||t.tag===31){var n=xs(t,67108864);n!==null&&ni(n,t,67108864),yd(t,67108864)}}function u_(t){if(t.tag===13||t.tag===31){var n=pi();n=Qr(n);var a=xs(t,n);a!==null&&ni(a,t,n),yd(t,n)}}var gc=!0;function Gy(t,n,a,o){var u=B.T;B.T=null;var d=H.p;try{H.p=2,Md(t,n,a,o)}finally{H.p=d,B.T=u}}function Xy(t,n,a,o){var u=B.T;B.T=null;var d=H.p;try{H.p=8,Md(t,n,a,o)}finally{H.p=d,B.T=u}}function Md(t,n,a,o){if(gc){var u=bd(o);if(u===null)ld(t,n,o,_c,a),d_(t,o);else if(qy(u,t,n,a,o))o.stopPropagation();else if(d_(t,o),n&4&&-1<Wy.indexOf(t)){for(;u!==null;){var d=oa(u);if(d!==null)switch(d.tag){case 3:if(d=d.stateNode,d.current.memoizedState.isDehydrated){var b=Ne(d.pendingLanes);if(b!==0){var L=d;for(L.pendingLanes|=2,L.entangledLanes|=2;b;){var V=1<<31-Pe(b);L.entanglements[1]|=V,b&=~V}Ki(d),(kt&6)===0&&($l=Et()+500,Uo(0))}}break;case 31:case 13:L=xs(d,2),L!==null&&ni(L,d,2),tc(),yd(d,2)}if(d=bd(o),d===null&&ld(t,n,o,_c,a),d===u)break;u=d}u!==null&&o.stopPropagation()}else ld(t,n,o,null,a)}}function bd(t){return t=Eu(t),Ed(t)}var _c=null;function Ed(t){if(_c=null,t=ra(t),t!==null){var n=c(t);if(n===null)t=null;else{var a=n.tag;if(a===13){if(t=f(n),t!==null)return t;t=null}else if(a===31){if(t=p(n),t!==null)return t;t=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;t=null}else n!==t&&(t=null)}}return _c=t,null}function f_(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(wt()){case z:return 2;case T:return 8;case $:case ce:return 32;case me:return 268435456;default:return 32}default:return 32}}var Td=!1,ts=null,ns=null,is=null,Ho=new Map,ko=new Map,as=[],Wy="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function d_(t,n){switch(t){case"focusin":case"focusout":ts=null;break;case"dragenter":case"dragleave":ns=null;break;case"mouseover":case"mouseout":is=null;break;case"pointerover":case"pointerout":Ho.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":ko.delete(n.pointerId)}}function Vo(t,n,a,o,u,d){return t===null||t.nativeEvent!==d?(t={blockedOn:n,domEventName:a,eventSystemFlags:o,nativeEvent:d,targetContainers:[u]},n!==null&&(n=oa(n),n!==null&&c_(n)),t):(t.eventSystemFlags|=o,n=t.targetContainers,u!==null&&n.indexOf(u)===-1&&n.push(u),t)}function qy(t,n,a,o,u){switch(n){case"focusin":return ts=Vo(ts,t,n,a,o,u),!0;case"dragenter":return ns=Vo(ns,t,n,a,o,u),!0;case"mouseover":return is=Vo(is,t,n,a,o,u),!0;case"pointerover":var d=u.pointerId;return Ho.set(d,Vo(Ho.get(d)||null,t,n,a,o,u)),!0;case"gotpointercapture":return d=u.pointerId,ko.set(d,Vo(ko.get(d)||null,t,n,a,o,u)),!0}return!1}function h_(t){var n=ra(t.target);if(n!==null){var a=c(n);if(a!==null){if(n=a.tag,n===13){if(n=f(a),n!==null){t.blockedOn=n,Ys(t.priority,function(){u_(a)});return}}else if(n===31){if(n=p(a),n!==null){t.blockedOn=n,Ys(t.priority,function(){u_(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){t.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}t.blockedOn=null}function vc(t){if(t.blockedOn!==null)return!1;for(var n=t.targetContainers;0<n.length;){var a=bd(t.nativeEvent);if(a===null){a=t.nativeEvent;var o=new a.constructor(a.type,a);bu=o,a.target.dispatchEvent(o),bu=null}else return n=oa(a),n!==null&&c_(n),t.blockedOn=a,!1;n.shift()}return!0}function p_(t,n,a){vc(t)&&a.delete(n)}function Yy(){Td=!1,ts!==null&&vc(ts)&&(ts=null),ns!==null&&vc(ns)&&(ns=null),is!==null&&vc(is)&&(is=null),Ho.forEach(p_),ko.forEach(p_)}function xc(t,n){t.blockedOn===n&&(t.blockedOn=null,Td||(Td=!0,r.unstable_scheduleCallback(r.unstable_NormalPriority,Yy)))}var Sc=null;function m_(t){Sc!==t&&(Sc=t,r.unstable_scheduleCallback(r.unstable_NormalPriority,function(){Sc===t&&(Sc=null);for(var n=0;n<t.length;n+=3){var a=t[n],o=t[n+1],u=t[n+2];if(typeof o!="function"){if(Ed(o||a)===null)continue;break}var d=oa(a);d!==null&&(t.splice(n,3),n-=3,bf(d,{pending:!0,data:u,method:a.method,action:o},o,u))}}))}function Er(t){function n(V){return xc(V,t)}ts!==null&&xc(ts,t),ns!==null&&xc(ns,t),is!==null&&xc(is,t),Ho.forEach(n),ko.forEach(n);for(var a=0;a<as.length;a++){var o=as[a];o.blockedOn===t&&(o.blockedOn=null)}for(;0<as.length&&(a=as[0],a.blockedOn===null);)h_(a),a.blockedOn===null&&as.shift();if(a=(t.ownerDocument||t).$$reactFormReplay,a!=null)for(o=0;o<a.length;o+=3){var u=a[o],d=a[o+1],b=u[wn]||null;if(typeof d=="function")b||m_(a);else if(b){var L=null;if(d&&d.hasAttribute("formAction")){if(u=d,b=d[wn]||null)L=b.formAction;else if(Ed(u)!==null)continue}else L=b.action;typeof L=="function"?a[o+1]=L:(a.splice(o,3),o-=3),m_(a)}}}function g_(){function t(d){d.canIntercept&&d.info==="react-transition"&&d.intercept({handler:function(){return new Promise(function(b){return u=b})},focusReset:"manual",scroll:"manual"})}function n(){u!==null&&(u(),u=null),o||setTimeout(a,20)}function a(){if(!o&&!navigation.transition){var d=navigation.currentEntry;d&&d.url!=null&&navigation.navigate(d.url,{state:d.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var o=!1,u=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){o=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),u!==null&&(u(),u=null)}}}function Ad(t){this._internalRoot=t}yc.prototype.render=Ad.prototype.render=function(t){var n=this._internalRoot;if(n===null)throw Error(s(409));var a=n.current,o=pi();o_(a,o,t,n,null,null)},yc.prototype.unmount=Ad.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var n=t.containerInfo;o_(t.current,2,null,t,null,null),tc(),n[Zn]=null}};function yc(t){this._internalRoot=t}yc.prototype.unstable_scheduleHydration=function(t){if(t){var n=$r();t={blockedOn:null,target:t,priority:n};for(var a=0;a<as.length&&n!==0&&n<as[a].priority;a++);as.splice(a,0,t),a===0&&h_(t)}};var __=e.version;if(__!=="19.2.1")throw Error(s(527,__,"19.2.1"));H.findDOMNode=function(t){var n=t._reactInternals;if(n===void 0)throw typeof t.render=="function"?Error(s(188)):(t=Object.keys(t).join(","),Error(s(268,t)));return t=h(n),t=t!==null?_(t):null,t=t===null?null:t.stateNode,t};var jy={bundleType:0,version:"19.2.1",rendererPackageName:"react-dom",currentDispatcherRef:B,reconcilerVersion:"19.2.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Mc=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Mc.isDisabled&&Mc.supportsFiber)try{ge=Mc.inject(jy),Z=Mc}catch{}}return Xo.createRoot=function(t,n){if(!l(t))throw Error(s(299));var a=!1,o="",u=Eg,d=Tg,b=Ag;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(o=n.identifierPrefix),n.onUncaughtError!==void 0&&(u=n.onUncaughtError),n.onCaughtError!==void 0&&(d=n.onCaughtError),n.onRecoverableError!==void 0&&(b=n.onRecoverableError)),n=s_(t,1,!1,null,null,a,o,null,u,d,b,g_),t[Zn]=n.current,od(t),new Ad(n)},Xo.hydrateRoot=function(t,n,a){if(!l(t))throw Error(s(299));var o=!1,u="",d=Eg,b=Tg,L=Ag,V=null;return a!=null&&(a.unstable_strictMode===!0&&(o=!0),a.identifierPrefix!==void 0&&(u=a.identifierPrefix),a.onUncaughtError!==void 0&&(d=a.onUncaughtError),a.onCaughtError!==void 0&&(b=a.onCaughtError),a.onRecoverableError!==void 0&&(L=a.onRecoverableError),a.formState!==void 0&&(V=a.formState)),n=s_(t,1,!0,n,a??null,o,u,V,d,b,L,g_),n.context=r_(null),a=n.current,o=pi(),o=Qr(o),u=Ga(o),u.callback=null,Xa(a,u,o),a=o,n.current.lanes=a,je(n,a),Ki(n),t[Zn]=n.current,od(t),new yc(n)},Xo.version="19.2.1",Xo}var R_;function lM(){if(R_)return Cd.exports;R_=1;function r(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(r)}catch(e){console.error(e)}}return r(),Cd.exports=oM(),Cd.exports}var cM=lM();function uM(r,e){if(r instanceof RegExp)return{keys:!1,pattern:r};var i,s,l,c,f=[],p="",m=r.split("/");for(m[0]||m.shift();l=m.shift();)i=l[0],i==="*"?(f.push(i),p+=l[1]==="?"?"(?:/(.*))?":"/(.*)"):i===":"?(s=l.indexOf("?",1),c=l.indexOf(".",1),f.push(l.substring(1,~s?s:~c?c:l.length)),p+=~s&&!~c?"(?:/([^/]+?))?":"/([^/]+?)",~c&&(p+=(~s?"?":"")+"\\"+l.substring(c))):p+="/"+l;return{keys:f,pattern:new RegExp("^"+p+(e?"(?=$|/)":"/?$"),"i")}}var Ud={exports:{}},Od={};var w_;function fM(){if(w_)return Od;w_=1;var r=pu();function e(v,g){return v===g&&(v!==0||1/v===1/g)||v!==v&&g!==g}var i=typeof Object.is=="function"?Object.is:e,s=r.useState,l=r.useEffect,c=r.useLayoutEffect,f=r.useDebugValue;function p(v,g){var x=g(),M=s({inst:{value:x,getSnapshot:g}}),R=M[0].inst,y=M[1];return c(function(){R.value=x,R.getSnapshot=g,m(R)&&y({inst:R})},[v,x,g]),l(function(){return m(R)&&y({inst:R}),v(function(){m(R)&&y({inst:R})})},[v]),f(x),x}function m(v){var g=v.getSnapshot;v=v.value;try{var x=g();return!i(v,x)}catch{return!0}}function h(v,g){return g()}var _=typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"?h:p;return Od.useSyncExternalStore=r.useSyncExternalStore!==void 0?r.useSyncExternalStore:_,Od}var C_;function dM(){return C_||(C_=1,Ud.exports=fM()),Ud.exports}var hM=dM();const pM=nM.useInsertionEffect,mM=typeof window<"u"&&typeof window.document<"u"&&typeof window.document.createElement<"u",gM=mM?et.useLayoutEffect:et.useEffect,_M=pM||gM,rx=r=>{const e=et.useRef([r,(...i)=>e[0](...i)]).current;return _M(()=>{e[0]=r}),e[1]},vM="popstate",fp="pushState",dp="replaceState",xM="hashchange",N_=[vM,fp,dp,xM],SM=r=>{for(const e of N_)addEventListener(e,r);return()=>{for(const e of N_)removeEventListener(e,r)}},ox=(r,e)=>hM.useSyncExternalStore(SM,r,e),yM=()=>location.search,MM=({ssrSearch:r=""}={})=>ox(yM,()=>r),D_=()=>location.pathname,bM=({ssrPath:r}={})=>ox(D_,r?()=>r:D_),EM=(r,{replace:e=!1,state:i=null}={})=>history[e?dp:fp](i,"",r),TM=(r={})=>[bM(r),EM],L_=Symbol.for("wouter_v3");if(typeof history<"u"&&typeof window[L_]>"u"){for(const r of[fp,dp]){const e=history[r];history[r]=function(){const i=e.apply(this,arguments),s=new Event(r);return s.arguments=arguments,dispatchEvent(s),i}}Object.defineProperty(window,L_,{value:!0})}const AM=(r,e)=>e.toLowerCase().indexOf(r.toLowerCase())?"~"+e:e.slice(r.length)||"/",lx=(r="")=>r==="/"?"":r,RM=(r,e)=>r[0]==="~"?r.slice(1):lx(e)+r,wM=(r="",e)=>AM(U_(lx(r)),U_(e)),U_=r=>{try{return decodeURI(r)}catch{return r}},cx={hook:TM,searchHook:MM,parser:uM,base:"",ssrPath:void 0,ssrSearch:void 0,ssrContext:void 0,hrefs:r=>r},ux=et.createContext(cx),cl=()=>et.useContext(ux),fx={},dx=et.createContext(fx),CM=()=>et.useContext(dx),mu=r=>{const[e,i]=r.hook(r);return[wM(r.base,e),rx((s,l)=>i(RM(s,r.base),l))]},NM=()=>mu(cl()),hx=(r,e,i,s)=>{const{pattern:l,keys:c}=e instanceof RegExp?{keys:!1,pattern:e}:r(e||"*",s),f=l.exec(i)||[],[p,...m]=f;return p!==void 0?[!0,(()=>{const h=c!==!1?Object.fromEntries(c.map((v,g)=>[v,m[g]])):f.groups;let _={...m};return h&&Object.assign(_,h),_})(),...s?[p]:[]]:[!1,null]},DM=({children:r,...e})=>{const i=cl(),s=e.hook?cx:i;let l=s;const[c,f]=e.ssrPath?.split("?")??[];f&&(e.ssrSearch=f,e.ssrPath=c),e.hrefs=e.hrefs??e.hook?.hrefs;let p=et.useRef({}),m=p.current,h=m;for(let _ in s){const v=_==="base"?s[_]+(e[_]||""):e[_]||s[_];m===h&&v!==h[_]&&(p.current=h={...h}),h[_]=v,(v!==s[_]||v!==l[_])&&(l=h)}return et.createElement(ux.Provider,{value:l,children:r})},O_=({children:r,component:e},i)=>e?et.createElement(e,{params:i}):typeof r=="function"?r(i):r,LM=r=>{let e=et.useRef(fx);const i=e.current;return e.current=Object.keys(r).length!==Object.keys(i).length||Object.entries(r).some(([s,l])=>l!==i[s])?r:i},Zi=({path:r,nest:e,match:i,...s})=>{const l=cl(),[c]=mu(l),[f,p,m]=i??hx(l.parser,r,c,e),h=LM({...CM(),...p});if(!f)return null;const _=m?et.createElement(DM,{base:m},O_(s,h)):O_(s,h);return et.createElement(dx.Provider,{value:h,children:_})};et.forwardRef((r,e)=>{const i=cl(),[s,l]=mu(i),{to:c="",href:f=c,onClick:p,asChild:m,children:h,className:_,replace:v,state:g,...x}=r,M=rx(y=>{y.ctrlKey||y.metaKey||y.altKey||y.shiftKey||y.button!==0||(p?.(y),y.defaultPrevented||(y.preventDefault(),l(f,r)))}),R=i.hrefs(f[0]==="~"?f.slice(1):i.base+f,i);return m&&et.isValidElement(h)?et.cloneElement(h,{onClick:M,href:R}):et.createElement("a",{...x,onClick:M,href:R,className:_?.call?_(s===f):_,children:h,ref:e})});const yh=r=>Array.isArray(r)?r.flatMap(e=>yh(e&&e.type===et.Fragment?e.props.children:e)):[r],UM=({children:r,location:e})=>{const i=cl(),[s]=mu(i);typeof window<"u"&&(window.__WOUTER_ROUTES__||(window.__WOUTER_ROUTES__=[]),yh(r).forEach(c=>{if(et.isValidElement(c)&&c.props.path){const f=c.props.path;window.__WOUTER_ROUTES__.includes(f)||window.__WOUTER_ROUTES__.push(f)}}));for(const l of yh(r)){let c=0;if(et.isValidElement(l)&&(c=hx(i.parser,l.props.path,e||s,l.props.nest))[0])return et.cloneElement(l,{match:c})}return null},OM="./",ks={assets:{galleryPeopleUrl:"https://iid7oom21.github.io/abdulrhman/raven/assets/home/episode-1.webp",galleryPlacesUrl:"https://iid7oom21.github.io/abdulrhman/raven/assets/home/case-record-780.webp"},cloud:{modelUrl:`${OM}media/Zaghetto.pcd`,fov:30,size:.78,bleed:.07,wide:1.3,pointSize:.005,streak:.8,grain:.335,radius:.4,saturation:.6,goldenStops:[{pos:0,hex:"#FFFFFF"},{pos:32,hex:"#C8A9EB"},{pos:100,hex:"#E2E626"}],faceYaw:.05,facePitch:.19,headShare:.45,headY:.1,glowStrength:.02,glowRadius:.9,glowThreshold:0,glowGamma:.6,touchStrength:.6,veilFace:.1,veilEdge:.6,veilSide:.45,scatter:.05,drift:.01,dustRatio:.7,dustSize:-.45},ground:{darkRgb:[0,0,0],lightRgb:[232,229,239]}},Tn="https://iid7oom21.github.io/abdulrhman/assets/audio/raven",Be={locale:{lang:"ar",dir:"rtl",clockLocale:"en-GB",numberLocale:"en-US"},meta:{title:"RAVEN — نظام وعالم قصص سينمائية أصلية"},header:{homeLabel:"RAVEN OS — العودة إلى الأعلى",statusLabel:"RAVEN متصل",statusAriaLabel:"RAVEN متصل — عرض حالة النظام والعالم",navLabel:"الأقسام",osLinkLabel:"قاعة النظام",mobileMenuLabel:"فتح قائمة التنقل",mobileMenuCloseLabel:"إغلاق قائمة التنقل",navLinks:[{id:"status",label:"الحالة",href:"#status",action:"modal",modal:"status"},{id:"episodes",label:"الحلقات",href:"#memory",action:"scroll"},{id:"case",label:"القضية",href:"#agents",action:"scroll"},{id:"raven",label:"القاعة",href:"#raven",action:"scroll"}],signInLabel:"الموسيقى",signInPlayingLabel:"الموسيقى · تعمل",ctaLabel:"ادخل قاعة RAVEN",ctaHref:"#raven-preview"},hero:{srHeading:"مرحبًا، في RAVEN",pixelTitleLines:["مرحبًا،","في RAVEN"],badge:"قاعة 1 · نسخة حيّة",meta:"RAVEN · مشروع سينمائي مستقل لعبدالرحمن العتيبي",leadLine1:"أصيغ الغموض فنيًا،",leadLine2:"وأبني عوالم خيالية لا تُنسى.",leadSecondary:"RAVEN 17 · الاسم المحذوف · 18 مسارًا."},os:{srHeading:"عالم RAVEN بالكامل، في قاعة واحدة حيّة.",frameBadge:"RAVEN OS",frameTitlePrimary:"عالم RAVEN بالكامل،",frameTitleSecondary:"في قاعة واحدة حيّة.",gallery:[{id:"people",className:"ow--img-b",src:ks.assets.galleryPeopleUrl,alt:"لقطة من الحلقة الأولى في مسلسل RAVEN 17",caption:"RAVEN 17",count:"3",at:.42,drift:12},{id:"places",className:"ow--img-c",src:ks.assets.galleryPlacesUrl,alt:"ملف قضية الاسم المحذوف التفاعلية",caption:"الاسم المحذوف",count:"1",at:.48,drift:16}],addImageLabel:"افتح الأرشيف",toolbarChips:[{label:"الحلقات",kbd:"⌘1"},{label:"القضية",kbd:"⌘2"},{label:"الموسيقى",kbd:"⌘M"}],focusChart:{title:"مسارات قاعة RAVEN",delta:"18 مسارًا",bars:[46,62,34,28,74,58,86],nowIndex:6,axisStart:"قاعة 1",axisEnd:"الآن"},composer:{placeholder:"اسأل أرشيف RAVEN أي شيء…",typedPrompt:"افتح الحلقة الأولى من RAVEN 17، وشغّل الموسيقى التصويرية في الخلفية.",chips:["حلقات","أدلة"]},toastText:"تم. قاعة RAVEN جاهزة الآن."},memory:{badge:"3 حلقات",eyebrow:"RAVEN 17 والأرشيف",titlePrimary:"غموض نفسي، أدلة لا تقول الحقيقة كاملة.",titleSecondary:"وشخصية لا تكشف كل ما تعرفه.",body:"شاهد RAVEN 17 بثلاث حلقات مرتبة من الأولى إلى الثالثة، واحتفظ بملاحظاتك واستنتاجاتك على جهازك فقط.",chips:[{label:"الحلقة 01"},{label:"الحلقة 02"},{label:"الحلقة 03"},{label:"أرشيف محلي"}],episodesPanel:{title:"حلقات RAVEN 17",badge:"شاهد الآن",openAllLabel:"كل الحلقات",allEpisodesUrl:"https://iid7oom21.github.io/abdulrhman/raven/episodes/?lang=ar",items:[{number:"01",title:"الحلقة الأولى",subtitle:"بداية الغموض · RAVEN 17",thumbUrl:"https://iid7oom21.github.io/abdulrhman/raven/assets/home/episode-1.webp",href:"https://iid7oom21.github.io/abdulrhman/raven/episodes/?episode=1&lang=ar"},{number:"02",title:"الحلقة الثانية",subtitle:"أدلة غير مكتملة · RAVEN 17",thumbUrl:"https://iid7oom21.github.io/abdulrhman/raven/assets/home/episode-2.webp",href:"https://iid7oom21.github.io/abdulrhman/raven/episodes/?episode=2&lang=ar"},{number:"03",title:"الحلقة الثالثة",subtitle:"الذروة وكشف المسار · RAVEN 17",thumbUrl:"https://iid7oom21.github.io/abdulrhman/raven/assets/home/episode-3.webp",href:"https://iid7oom21.github.io/abdulrhman/raven/episodes/?episode=3&lang=ar"}]},rememberedPanel:{title:"نبض الأرشيف",rangeAriaLabel:"النطاق الزمني",defaultRange:"Week",ranges:["Day","Week","Month"],rangeLabels:{Day:"يوم",Week:"أسبوع",Month:"شهر"},nowLabel:"الآن",keptSuffix:"دليل وملاحظة",forgottenSuffix:"مؤرشفة محليًا",datasets:{Day:{values:[14,22,46,38,18,26,58,44,30,62,40,72],axis:["8 ص","10 ص","12 م","2 م","4 م","الآن"],now:11,keptCount:18,forgottenCount:3},Week:{values:[48,62,30,24,70,56,66],axis:["الخميس","الجمعة","السبت","الأحد","الاثنين","الثلاثاء","الآن"],now:6,keptCount:124,forgottenCount:19},Month:{values:[34,52,28,61,44,22,57,70,38,26,49,63,31,55,72,40,24,58,66,35,47,69,29,53,74,42,36,60,51,68],axis:["22 سبتمبر","29 سبتمبر","6 أكتوبر","13 أكتوبر","الآن"],now:29,keptCount:540,forgottenCount:84}}},storagePanel:{title:"خصوصية ملاحظاتك",badge:"على جهازك",devicePercent:100,deviceLabel:"تُحفظ على جهازك فقط · 100%",cloudLabel:"إرسال تلقائي · 0%",chips:[{label:"ملاحظات الحلقات",kbd:"⌘S"},{label:"حفظ جلسة القضية",kbd:"⌘K"}]}},agents:{badge:"قابل للعب",eyebrow:"قضية الاسم المحذوف",titlePrimary:"خانة ممسوحة، ودعوة بعد العشاء.",titleSecondary:"ومكتبة ما رجع منها صاحبها.",body:"اقرأ افتتاح قضية «الاسم المحذوف» وجرّب اختياراته، ثم انتقل إلى «بعد العرض» و«آخر الليل» و«مختبر رايفن» من نفس القاعة.",chips:[{label:"الاسم المحذوف",kbd:"⌘2"},{label:"بعد العرض",kbd:"⌘E"},{label:"آخر الليل",kbd:"L"}],casePanel:{title:"الاسم المحذوف",badge:"افتتاح قابل للعب",imageUrl:"https://iid7oom21.github.io/abdulrhman/raven/assets/home/case-record-780.webp",imageAlt:"ملف وأدلة قضية الاسم المحذوف",blurb:"خانة ممسوحة، ودعوة بعد العشاء، ومكتبة ما رجع منها صاحبها. اقرأ الافتتاح وجرّب اختياراته الآن.",playInPortalLabel:"العب الافتتاح هنا",openExternalLabel:"افتح القضية",href:"https://iid7oom21.github.io/abdulrhman/raven/deleted-name/",note:"الافتتاح متاح مباشرة الآن، والقضية التفاعلية إضافة مستقلة لعالم RAVEN."},timeSavedPanel:{title:"نشاط القاعة والتجارب",minutesCount:134,initialFormatted:"2 س 14 د",hmUnits:{hours:"س",minutes:"د"},values:[10,10,10,10,10,10,10,10,10,10,84,10,10,10,10,24,24,24,66,40,10,10,10,52,10,92,30,10,10,48,64],axis:["6 ص","8 ص","10 ص","12 م","2 م","الآن"],nowLabel:"الآن",now:30,handledCount:18,noteSuffix:"مسارًا سينمائيًا · 6 عوالم متصلة في القاعة"},goldenTimePanel:{title:"مكتبة الصوت السينمائي",badge:"جاهز · 18",percentCount:100,statLabel:"مسارات RAVEN الرسمية متاحة للاستماع والتنزيل",totalTicks:48,litTicks:42,note:"اختر أي مسار من مشغّل الموسيقى أسفل الصفحة أثناء التصفح."}},raven:{badge:"القاعة الرئيسية",eyebrow:"عالم RAVEN الكامل",titlePrimary:"ادخل قاعة RAVEN.",titleSecondary:"كل الحلقات والقضايا والورش في مكان واحد.",body:"افتح قاعة RAVEN التفاعلية مباشرة هنا داخل الصفحة أو في تبويب مستقل، وتنقّل بين الحلقات واللعب والمونتاج والمانجا والمختبر.",url:"https://iid7oom21.github.io/abdulrhman/raven/?v=hall-1",posterUrl:"https://iid7oom21.github.io/abdulrhman/assets/raven-share.jpg",posterAlt:"ملصق RAVEN: رجل بمعطف أسود خلف مكتب معتم وإلى جانبه غراب واسم RAVEN بحروف ذهبية",chips:[{label:"RAVEN 17"},{label:"الاسم المحذوف"},{label:"بعد العرض"},{label:"آخر الليل"},{label:"ليالي الحبر"},{label:"مختبر رايفن"}],hallPanel:{title:"قاعة RAVEN — Hall 1",badge:"متصل · 18 مسارًا",tagline:"أصيغ الغموض فنيًا، وأبني عوالم خيالية لا تُنسى.",primaryCta:"افتح القاعة هنا",externalCta:"افتح في تبويب مستقل",note:"يمكنك التنقل بين جميع أقسام RAVEN داخل النافذة أو فتح الموقع الرسمي بملء الشاشة."},worldsPanel:{title:"اختر وجهتك في RAVEN",badge:"6 عوالم",openHereLabel:"افتح هنا",links:[{id:"episodes",title:"RAVEN 17",subtitle:"ثلاث حلقات سينمائية أصلية",href:"https://iid7oom21.github.io/abdulrhman/raven/episodes/?lang=ar"},{id:"deleted-name",title:"الاسم المحذوف",subtitle:"افتتاح قضية تفاعلي قابل للعب",href:"https://iid7oom21.github.io/abdulrhman/raven/deleted-name/"},{id:"after-show",title:"بعد العرض",subtitle:"مونتاج 12 ثانية وورش تفاعلية",href:"https://iid7oom21.github.io/abdulrhman/raven/after-show/?lang=ar"},{id:"late-night",title:"آخر الليل",subtitle:"الألعاب والمحاكاة في المحطّة",href:"https://iid7oom21.github.io/abdulrhman/raven/late-night/"},{id:"ink-studio",title:"ليالي الحبر",subtitle:"عالم الأنمي والمانجا",href:"https://iid7oom21.github.io/abdulrhman/raven/late-night/ink-studio.html"},{id:"lab",title:"مختبر رايفن",subtitle:"تسع تجارب تفاعلية مستقلة",href:"https://iid7oom21.github.io/abdulrhman/raven/lab/"}]},audioPlayer:{regionLabel:"مشغّل موسيقى RAVEN",playLabel:"تشغيل",pauseLabel:"إيقاف",prevLabel:"السابقة",nextLabel:"التالية",muteLabel:"كتم",unmuteLabel:"إلغاء الكتم",volumeLabel:"الصوت",selectTrackLabel:"اختيار الأغنية",downloadLabel:"تنزيل MP3",expandLabel:"توسيع مشغّل الموسيقى",collapseLabel:"تصغير مشغّل الموسيقى",tracks:[{title:"One More Chair",url:`${Tn}/15.mp3`,downloadName:"RAVEN-15-One-More-Chair.mp3"},{title:"Bring Me the Roses Now",url:`${Tn}/14.mp3`,downloadName:"RAVEN-14-Bring-Me-the-Roses-Now.mp3"},{title:"They Call It a Living",url:`${Tn}/16.mp3`,downloadName:"RAVEN-16-They-Call-It-a-Living.mp3"},{title:"Bring Me the Roses Now (II)",url:`${Tn}/17.mp3`,downloadName:"RAVEN-17-Bring-Me-the-Roses-Now-II.mp3"},{title:"One More Chair (II)",url:`${Tn}/18.mp3`,downloadName:"RAVEN-18-One-More-Chair-II.mp3"},{title:"Raven: Return of the Shadows",url:`${Tn}/01.mp3`,downloadName:"RAVEN-01-Return-of-the-Shadows.mp3"},{title:"Raven by Abdulrahman",url:`${Tn}/02.mp3`,downloadName:"RAVEN-02-Raven-by-Abdulrahman.mp3"},{title:"RAVEN — A Beautiful Alibi",url:`${Tn}/03.mp3`,downloadName:"RAVEN-03-A-Beautiful-Alibi.mp3"},{title:"RAVEN — Keep Me Guessing",url:`${Tn}/04.mp3`,downloadName:"RAVEN-04-Keep-Me-Guessing.mp3"},{title:"RAVEN — Keep Me Guessing (II)",url:`${Tn}/05.mp3`,downloadName:"RAVEN-05-Keep-Me-Guessing.mp3"},{title:"Raven",url:`${Tn}/06.mp3`,downloadName:"RAVEN-06-Raven.mp3"},{title:"Raven: Return of the Shadows (II)",url:`${Tn}/07.mp3`,downloadName:"RAVEN-07-Return-of-the-Shadows.mp3"},{title:"RAVEN — A Beautiful Alibi (II)",url:`${Tn}/08.mp3`,downloadName:"RAVEN-08-A-Beautiful-Alibi.mp3"},{title:"Raven by Abdulrahman (II)",url:`${Tn}/09.mp3`,downloadName:"RAVEN-09-Raven-by-Abdulrahman.mp3"},{title:"Raven, Keep Me Guessing",url:`${Tn}/10.mp3`,downloadName:"RAVEN-10-Keep-Me-Guessing.mp3"},{title:"Raven (II)",url:`${Tn}/11.mp3`,downloadName:"RAVEN-11-Raven.mp3"},{title:"Raven, Keep Me Guessing (II)",url:`${Tn}/12.mp3`,downloadName:"RAVEN-12-Keep-Me-Guessing.mp3"},{title:"RAVEN — Keep Me Guessing (III)",url:`${Tn}/13.mp3`,downloadName:"RAVEN-13-Keep-Me-Guessing.mp3"}]}},modals:{demoNoticeBadge:"نظام RAVEN",closeLabel:"إغلاق النافذة",access:{title:"قائمة إشعارات RAVEN",subtitle:"تصلك الحلقات والقضايا الجديدة فور توفرها.",demoDisclaimer:"عرض تفاعلي محلي فقط — لا يُرسَل أي بريد أو يُخزَّن خارج المتصفح.",emailLabel:"البريد الإلكتروني",emailPlaceholder:"you@domain.example",focusLabel:"ما أكثر ما تنتظره في عالم RAVEN؟",focusOptions:["حلقات RAVEN 17 الجديدة","قضايا الاسم المحذوف","الموسيقى وتجارب المختبر"],submitLabel:"عرض بطاقة المتابعة",confirmedTitle:"تم تسجيل بطاقة المتابعة (عرض)",confirmedBody:"بطاقة معاينة محلية فقط — لم يُرسَل أي بريد إلى خادم خارجي.",resetLabel:"جرّب إدخالًا آخر",doneLabel:"تم"},signin:{title:"حافظة RAVEN المحلية",subtitle:"افتح جلستك المحلية لمتابعة ملاحظات الحلقات والقضية.",demoDisclaimer:"عرض تفاعلي محلي فقط — لا يجري أي تحقق حقيقي أو بحث سحابي.",handleLabel:"الاسم أو المعرّف المحلي",handlePlaceholder:"raven.local · abdulrahman",passkeyLabel:"فتح الجلسة المحلية",unlockedTitle:"فُتحت الحافظة المحلية (عرض)",unlockedBody:"جلسة محلية محاكاة نشطة لعلامة تبويب المعاينة هذه فقط.",enclaveMeta:"بصمة المفتاح · 9F4A·C8E2 · على الجهاز فقط",lockLabel:"قفل الجلسة",continueLabel:"متابعة الاستكشاف"},status:{title:"حالة نظام RAVEN",subtitle:"المسرح ثلاثي الأبعاد والروابط الحيّة لقاعة RAVEN والموسيقى التصويرية.",demoDisclaimer:"قاعة RAVEN والحلقات والموسيقى متصلة فعليًا بموقع المشروع الرسمي، مع حالة عارض WebGL الحقيقية.",jumpHeading:"انتقل إلى قسم",jumpLinks:[{label:"الأعلى · الواجهة",href:"#top"},{label:"إطار القاعة",href:"#os"},{label:"حلقات RAVEN 17",href:"#memory"},{label:"قضية الاسم المحذوف",href:"#agents"},{label:"قاعة RAVEN الكاملة",href:"#raven"}],renderer:{name:"مرحلة السحابة النقطية",fallback:"احتياطي مصفوفة نقطية عبر CSS نشط (WebGL غير متاح)",initializing:"جارٍ تهيئة تمثال السحابة النقطية عبر Three.js WebGL…",activePrefix:"نشط ·",activeSuffix:"نقطة ‎.pcd‎ + موجة GPGPU",pillWebgl:"WebGL",pillFallback:"احتياطي"},subsystems:[{name:"قاعة RAVEN الرسمية",state:"متصل",detail:"قصص سينمائية أصلية · قاعة 1 وعوالم تفاعلية",tone:"live"},{name:"مسلسل RAVEN 17",state:"جاهز",detail:"ثلاث حلقات مرتبة 01 · 02 · 03",tone:"lavender"},{name:"قضية الاسم المحذوف",state:"قابل للعب",detail:"افتتاح تفاعلي وحفظ ملاحظات على الجهاز فقط",tone:"live"},{name:"الموسيقى التصويرية",state:"18 مسارًا",detail:"بث مباشر وتنزيل MP3 من أرشيف RAVEN",tone:"quiet"}]},raven:{badge:"قاعة RAVEN الحيّة",title:"قاعة RAVEN",subtitle:"تصفّح وشاهد والعب مباشرة داخل المشروع، أو انتقل للعرض بملء الشاشة.",notice:"المحتوى والأرشيف يعملان مباشرة من رابط RAVEN الرسمي — يُوقَف مشغّل الصفحة تلقائيًا عند فتح القاعة لمنع تداخل الصوت.",openExternalLabel:"تبويب مستقل",iframeTitle:"RAVEN — قصص سينمائية أصلية",tabs:[{id:"hall",label:"القاعة",href:"https://iid7oom21.github.io/abdulrhman/raven/?v=hall-1"},{id:"episodes",label:"RAVEN 17",href:"https://iid7oom21.github.io/abdulrhman/raven/episodes/?lang=ar"},{id:"deleted-name",label:"الاسم المحذوف",href:"https://iid7oom21.github.io/abdulrhman/raven/deleted-name/"},{id:"after-show",label:"بعد العرض",href:"https://iid7oom21.github.io/abdulrhman/raven/after-show/?lang=ar"},{id:"late-night",label:"آخر الليل",href:"https://iid7oom21.github.io/abdulrhman/raven/late-night/"},{id:"ink-studio",label:"ليالي الحبر",href:"https://iid7oom21.github.io/abdulrhman/raven/late-night/ink-studio.html"},{id:"lab",label:"مختبر رايفن",href:"https://iid7oom21.github.io/abdulrhman/raven/lab/"}]}},notFound:{code:"404",title:"لا شيء يعيش على هذا العنوان",body:"عُد إلى قاعة RAVEN لاستكشاف الحلقات، وقضية الاسم المحذوف، والموسيقى التصويرية.",cta:"العودة إلى RAVEN"}};function PM({onOpenPortal:r}){const{casePanel:e,timeSavedPanel:i,goldenTimePanel:s}=Be.agents;return A.jsx("section",{"data-loc":"client/src/components/kin/AgentsSection.tsx:12",className:"screen screen--left",id:"agents","data-screen":"agents",children:A.jsxs("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:13",className:"screen__col",children:[A.jsxs("header",{"data-loc":"client/src/components/kin/AgentsSection.tsx:14",className:"screen__head","data-reveal":!0,"data-depth":"0.04",children:[A.jsxs("p",{"data-loc":"client/src/components/kin/AgentsSection.tsx:15",className:"screen__eyebrow",children:[A.jsxs("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:16",className:"badge","data-sq":!0,children:[A.jsx("i",{"data-loc":"client/src/components/kin/AgentsSection.tsx:17",className:"badge__dot badge__dot--live","aria-hidden":"true"}),Be.agents.badge]}),A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:23",children:Be.agents.eyebrow})]}),A.jsxs("h2",{"data-loc":"client/src/components/kin/AgentsSection.tsx:25",className:"screen__title",children:[Be.agents.titlePrimary," ",A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:27",className:"screen__sub",children:Be.agents.titleSecondary})]}),A.jsx("p",{"data-loc":"client/src/components/kin/AgentsSection.tsx:31",className:"screen__text",children:Be.agents.body})]}),A.jsx("ul",{"data-loc":"client/src/components/kin/AgentsSection.tsx:34",className:"chips","data-reveal":!0,"data-depth":"0.06",children:Be.agents.chips.map(l=>A.jsxs("li",{"data-loc":"client/src/components/kin/AgentsSection.tsx:36",className:"chip","data-sq":!0,children:[l.label,l.kbd?A.jsx("kbd",{"data-loc":"client/src/components/kin/AgentsSection.tsx:38","data-sq":!0,children:l.kbd}):null]},l.label))}),A.jsxs("article",{"data-loc":"client/src/components/kin/AgentsSection.tsx:43",className:"panel","data-sq":!0,"data-reveal":!0,"data-depth":"0.08",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:44",className:"panel__head",children:[A.jsx("h3",{"data-loc":"client/src/components/kin/AgentsSection.tsx:45",className:"panel__title",children:e.title}),A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:46",className:"badge badge--yellow","data-sq":!0,children:e.badge})]}),A.jsxs("button",{"data-loc":"client/src/components/kin/AgentsSection.tsx:50",type:"button",className:"raven-poster raven-poster--btn","data-sq":!0,onClick:()=>r(e.href,e.title),children:[A.jsx("img",{"data-loc":"client/src/components/kin/AgentsSection.tsx:56",src:e.imageUrl,alt:e.imageAlt,width:780,height:440,loading:"lazy",decoding:"async"}),A.jsxs("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:64",className:"raven-poster__overlay","aria-hidden":"true",children:[A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:65",className:"raven-poster__tag",children:e.badge}),A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:66",children:e.playInPortalLabel})]})]}),A.jsx("p",{"data-loc":"client/src/components/kin/AgentsSection.tsx:69",className:"panel__text",children:e.blurb}),A.jsxs("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:70",className:"raven-actions",children:[A.jsx("button",{"data-loc":"client/src/components/kin/AgentsSection.tsx:71",type:"button",className:"kin-btn kin-btn--primary","data-sq":!0,onClick:()=>r(e.href,e.title),children:e.playInPortalLabel}),A.jsxs("a",{"data-loc":"client/src/components/kin/AgentsSection.tsx:79",href:e.href,target:"_blank",rel:"noopener noreferrer",className:"kin-btn kin-btn--secondary","data-sq":!0,children:[A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:86",children:e.openExternalLabel}),A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:87",className:"ico-flip","aria-hidden":"true",children:"↗"})]})]}),A.jsx("p",{"data-loc":"client/src/components/kin/AgentsSection.tsx:92",className:"panel__note",children:e.note})]}),A.jsxs("article",{"data-loc":"client/src/components/kin/AgentsSection.tsx:95",className:"panel","data-sq":!0,"data-reveal":!0,"data-depth":"0.1",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:96",className:"panel__head",children:[A.jsx("h3",{"data-loc":"client/src/components/kin/AgentsSection.tsx:97",className:"panel__title",children:i.title}),A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:98",className:"badge","data-sq":!0,children:A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:99","data-count":String(i.minutesCount),"data-format":"hm",children:i.initialFormatted})})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:107",className:"bars",children:[A.jsx("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:108",className:"bars__plot is-grown","aria-hidden":"true",children:i.values.map((l,c)=>{const f=c===i.now?"now":c<i.now&&l>10?"on":"";return A.jsx("i",{"data-loc":"client/src/components/kin/AgentsSection.tsx:117",className:f||void 0,style:{"--h":l,"--j":c}},c)})}),A.jsx("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:125",className:"bars__axis",children:i.axis.map(l=>A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:127",className:l===i.nowLabel?"is-now":void 0,children:l},l))})]}),A.jsxs("p",{"data-loc":"client/src/components/kin/AgentsSection.tsx:138",className:"panel__note",children:[A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:139","data-count":String(i.handledCount),children:i.handledCount.toLocaleString(Be.locale.numberLocale)})," ",i.noteSuffix]})]}),A.jsxs("article",{"data-loc":"client/src/components/kin/AgentsSection.tsx:148",className:"panel","data-sq":!0,"data-reveal":!0,"data-depth":"0.1",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:149",className:"panel__head",children:[A.jsx("h3",{"data-loc":"client/src/components/kin/AgentsSection.tsx:150",className:"panel__title",children:s.title}),A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:151",className:"badge badge--yellow","data-sq":!0,children:s.badge})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:155",className:"stat",children:[A.jsxs("p",{"data-loc":"client/src/components/kin/AgentsSection.tsx:156",className:"stat__value",children:[A.jsx("span",{"data-loc":"client/src/components/kin/AgentsSection.tsx:157","data-count":String(s.percentCount),children:s.percentCount}),A.jsx("small",{"data-loc":"client/src/components/kin/AgentsSection.tsx:160",children:"%"})]}),A.jsx("p",{"data-loc":"client/src/components/kin/AgentsSection.tsx:162",className:"stat__label",children:s.statLabel})]}),A.jsx("div",{"data-loc":"client/src/components/kin/AgentsSection.tsx:164",className:"ticks","aria-hidden":"true",children:Array.from({length:s.totalTicks},(l,c)=>A.jsx("i",{"data-loc":"client/src/components/kin/AgentsSection.tsx:166",className:c<s.litTicks?"on":"now",style:{"--j":c}},c))}),A.jsx("p",{"data-loc":"client/src/components/kin/AgentsSection.tsx:173",className:"panel__note",children:s.note})]})]})})}function IM(){return A.jsxs("section",{"data-loc":"client/src/components/kin/HeroSection.tsx:5",className:"hero",children:[A.jsx("h1",{"data-loc":"client/src/components/kin/HeroSection.tsx:6",className:"sr-only",children:Be.hero.srHeading}),A.jsxs("div",{"data-loc":"client/src/components/kin/HeroSection.tsx:7",className:"hero__note","data-sq":!0,children:[A.jsxs("div",{"data-loc":"client/src/components/kin/HeroSection.tsx:8",className:"hero__meta",children:[A.jsxs("span",{"data-loc":"client/src/components/kin/HeroSection.tsx:9",className:"badge","data-sq":!0,children:[A.jsx("i",{"data-loc":"client/src/components/kin/HeroSection.tsx:10",className:"badge__dot","aria-hidden":"true"}),Be.hero.badge]}),A.jsx("span",{"data-loc":"client/src/components/kin/HeroSection.tsx:13",children:Be.hero.meta})]}),A.jsxs("p",{"data-loc":"client/src/components/kin/HeroSection.tsx:15",className:"hero__lead",children:[Be.hero.leadLine1,A.jsx("br",{"data-loc":"client/src/components/kin/HeroSection.tsx:17"})," ",Be.hero.leadLine2," ",A.jsx("span",{"data-loc":"client/src/components/kin/HeroSection.tsx:18",children:Be.hero.leadSecondary})]})]})]})}function FM({activeModal:r,onClose:e,onNavigateSection:i,ravenPortalUrl:s,ravenPortalTitle:l,onSelectRavenPortal:c,webglFallback:f,pointCount:p}){const m=et.useRef(null),[h,_]=et.useState(""),[v,g]=et.useState(Be.modals.access.focusOptions[0]),[x,M]=et.useState(!1),[R,y]=et.useState(""),[S,O]=et.useState(!1);if(et.useEffect(()=>{if(!r)return;const E=document.activeElement;m.current?.focus();const F=G=>{G.key==="Escape"&&e()};return window.addEventListener("keydown",F),()=>{window.removeEventListener("keydown",F),E?.focus?.()}},[r,e]),!r)return null;const{modals:D}=Be,w=D.status.renderer,P=E=>{E.preventDefault(),M(!0)},N=E=>{E.preventDefault(),O(!0)},I=f?w.fallback:p>0?`${w.activePrefix} ${p.toLocaleString(Be.locale.numberLocale)} ${w.activeSuffix}`:w.initializing;return A.jsx("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:76",className:"kin-modal-backdrop",role:"presentation",onClick:E=>{E.target===E.currentTarget&&e()},children:A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:83",className:`kin-modal${r==="raven"?" kin-modal--wide":""}`,role:"dialog","aria-modal":"true","aria-labelledby":"kin-modal-title","data-modal-id":r,children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:90",className:"kin-modal__top",children:[A.jsxs("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:91",className:"badge",children:[A.jsx("i",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:92",className:`badge__dot${r==="status"||r==="raven"?" badge__dot--live":""}`,"aria-hidden":"true"}),r==="raven"?D.raven.badge:D.demoNoticeBadge]}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:98",className:"kin-modal__top-actions",children:[r==="raven"?A.jsxs("a",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:100",href:s,target:"_blank",rel:"noopener noreferrer",className:"kin-btn kin-btn--primary kin-btn--compact",children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:106",children:D.raven.openExternalLabel}),A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:107",className:"ico-flip","aria-hidden":"true",children:"↗"})]}):null,A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:112",ref:m,type:"button",className:"kin-modal__close",onClick:e,"aria-label":D.closeLabel,children:"×"})]})]}),r==="access"?A.jsxs(A.Fragment,{children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:126",className:"kin-modal__head",children:[A.jsx("h2",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:127",className:"kin-modal__title",id:"kin-modal-title",children:D.access.title}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:130",className:"kin-modal__sub",children:D.access.subtitle})]}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:132",className:"kin-modal__disclaimer",children:D.access.demoDisclaimer}),x?A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:137",className:"kin-result",role:"status",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:138",className:"kin-result__head",children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:139",className:"done","aria-hidden":"true"}),A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:140",children:D.access.confirmedTitle})]}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:142",className:"kin-result__text",children:D.access.confirmedBody}),A.jsxs("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:143",className:"kin-result__meta",children:[h.trim()||D.access.emailPlaceholder," ·"," ",v]}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:147",className:"kin-modal__actions",children:[A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:148",type:"button",className:"kin-btn kin-btn--secondary",onClick:()=>M(!1),children:D.access.resetLabel}),A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:155",type:"button",className:"kin-btn kin-btn--primary",onClick:e,children:D.access.doneLabel})]})]}):A.jsxs("form",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:165",className:"kin-modal__form",onSubmit:P,children:[A.jsxs("label",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:166",className:"kin-field",children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:167",className:"kin-field__label",children:D.access.emailLabel}),A.jsx("input",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:170",type:"email",className:"kin-field__input",placeholder:D.access.emailPlaceholder,value:h,onChange:E=>_(E.target.value),required:!0})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:180",className:"kin-field",children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:181",className:"kin-field__label",children:D.access.focusLabel}),A.jsx("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:184",className:"kin-choice-row",role:"group",children:D.access.focusOptions.map(E=>A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:186",type:"button",className:`kin-choice${v===E?" is-on":""}`,"aria-pressed":v===E,onClick:()=>g(E),children:E},E))})]}),A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:199",type:"submit",className:"kin-btn kin-btn--primary kin-btn--full",children:D.access.submitLabel})]})]}):null,r==="signin"?A.jsxs(A.Fragment,{children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:212",className:"kin-modal__head",children:[A.jsx("h2",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:213",className:"kin-modal__title",id:"kin-modal-title",children:D.signin.title}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:216",className:"kin-modal__sub",children:D.signin.subtitle})]}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:218",className:"kin-modal__disclaimer",children:D.signin.demoDisclaimer}),S?A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:223",className:"kin-result",role:"status",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:224",className:"kin-result__head",children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:225",className:"done","aria-hidden":"true"}),A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:226",children:D.signin.unlockedTitle})]}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:228",className:"kin-result__text",children:D.signin.unlockedBody}),A.jsxs("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:229",className:"kin-result__meta",children:[R.trim()||D.signin.handlePlaceholder," ·"," ",D.signin.enclaveMeta]}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:233",className:"kin-modal__actions",children:[A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:234",type:"button",className:"kin-btn kin-btn--secondary",onClick:()=>O(!1),children:D.signin.lockLabel}),A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:241",type:"button",className:"kin-btn kin-btn--primary",onClick:e,children:D.signin.continueLabel})]})]}):A.jsxs("form",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:251",className:"kin-modal__form",onSubmit:N,children:[A.jsxs("label",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:252",className:"kin-field",children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:253",className:"kin-field__label",children:D.signin.handleLabel}),A.jsx("input",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:256",type:"text",className:"kin-field__input",placeholder:D.signin.handlePlaceholder,value:R,onChange:E=>y(E.target.value)})]}),A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:265",type:"submit",className:"kin-btn kin-btn--primary kin-btn--full",children:D.signin.passkeyLabel})]})]}):null,r==="status"?A.jsxs(A.Fragment,{children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:278",className:"kin-modal__head",children:[A.jsx("h2",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:279",className:"kin-modal__title",id:"kin-modal-title",children:D.status.title}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:282",className:"kin-modal__sub",children:D.status.subtitle})]}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:284",className:"kin-modal__disclaimer",children:D.status.demoDisclaimer}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:288",className:"kin-status-list",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:289",className:"kin-status-row",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:290",children:[A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:291",className:"kin-status-row__name",children:w.name}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:292",className:"kin-status-row__detail",children:I})]}),A.jsxs("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:294",className:`kin-status-pill${f?" kin-status-pill--quiet":" kin-status-pill--live"}`,children:[A.jsx("i",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:297",className:"kin-status-pill__dot","aria-hidden":"true"}),f?w.pillFallback:w.pillWebgl]})]}),D.status.subsystems.map(E=>A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:303",className:"kin-status-row",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:304",children:[A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:305",className:"kin-status-row__name",children:E.name}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:306",className:"kin-status-row__detail",children:E.detail})]}),A.jsxs("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:308",className:`kin-status-pill kin-status-pill--${E.tone}`,children:[A.jsx("i",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:311",className:"kin-status-pill__dot","aria-hidden":"true"}),E.state]})]},E.name))]}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:318",className:"kin-field",children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:319",className:"kin-field__label",children:D.status.jumpHeading}),A.jsx("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:322",className:"kin-jump-grid",children:D.status.jumpLinks.map(E=>A.jsxs("a",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:324",href:E.href,className:"kin-jump-link",onClick:F=>{F.preventDefault(),e(),i(E.href)},children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:334",children:E.label}),A.jsx("span",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:335",className:"ico-flip","aria-hidden":"true",children:"↘"})]},E.href))})]})]}):null,r==="raven"?A.jsxs(A.Fragment,{children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:347",className:"kin-modal__head",children:[A.jsx("h2",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:348",className:"kin-modal__title",id:"kin-modal-title",children:l||D.raven.title}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:351",className:"kin-modal__sub",children:D.raven.subtitle})]}),A.jsx("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:353",className:"kin-raven-tabs",role:"navigation","aria-label":D.raven.title,children:D.raven.tabs.map(E=>{const F=s===E.href;return A.jsx("button",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:357",type:"button",className:`kin-choice${F?" is-on":""}`,"aria-pressed":F,onClick:()=>c(E.href,E.label),children:E.label},E.id)})}),A.jsx("p",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:369",className:"kin-modal__disclaimer",children:D.raven.notice}),A.jsx("div",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:370",className:"kin-raven-frame-wrap",children:A.jsx("iframe",{"data-loc":"client/src/components/kin/KinDemoModals.tsx:371",src:s,title:l||D.raven.iframeTitle,className:"kin-raven-frame",allow:"autoplay; fullscreen; web-share",allowFullScreen:!0},s)})]}):null]})})}function BM({onNavigateSection:r,onOpenModal:e,onToggleAudio:i,audioPlaying:s}){const[l,c]=et.useState(!1);et.useEffect(()=>{if(!l)return;const p=m=>{m.key==="Escape"&&c(!1)};return window.addEventListener("keydown",p),()=>window.removeEventListener("keydown",p)},[l]);const f=(p,m,h)=>{p.preventDefault(),c(!1),h?e(h):r(m)};return A.jsxs(A.Fragment,{children:[A.jsx("header",{"data-loc":"client/src/components/kin/KinHeader.tsx:44",className:"hd","data-header":!0,children:A.jsxs("div",{"data-loc":"client/src/components/kin/KinHeader.tsx:45",className:"hd__bar","data-sq":!0,children:[A.jsx("a",{"data-loc":"client/src/components/kin/KinHeader.tsx:46",className:"hd__tile",href:"#top","aria-label":Be.header.homeLabel,"data-sq":!0,onClick:p=>f(p,"#top"),children:A.jsxs("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:53",className:"mark","aria-hidden":"true",children:[A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:54"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:55"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:56"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:57"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:58"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:59"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:60"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:61"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:62"})]})}),A.jsxs("time",{"data-loc":"client/src/components/kin/KinHeader.tsx:66",className:"hd__clock","data-clock":!0,children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:67","data-hm":!0,children:"14:05"}),A.jsx("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:68",className:"hd__sec","data-s":!0,children:":00"})]}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:73",className:"hd__rule","aria-hidden":"true"}),A.jsxs("button",{"data-loc":"client/src/components/kin/KinHeader.tsx:75",type:"button",className:"hd__status",onClick:()=>e("status"),"aria-label":Be.header.statusAriaLabel,children:[A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:81",className:"hd__dot","aria-hidden":"true"}),Be.header.statusLabel]}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:85",className:"hd__rule hd__rule--status","aria-hidden":"true"}),A.jsx("nav",{"data-loc":"client/src/components/kin/KinHeader.tsx:87",className:"hd__nav","aria-label":Be.header.navLabel,children:Be.header.navLinks.map(p=>A.jsx("a",{"data-loc":"client/src/components/kin/KinHeader.tsx:89",href:p.href,onClick:m=>f(m,p.href,p.action==="modal"?p.modal:void 0),children:p.label},p.id))}),A.jsx("button",{"data-loc":"client/src/components/kin/KinHeader.tsx:105",type:"button",className:"hd__btn hd__btn--card","data-sq":!0,"aria-pressed":s,onClick:i,children:s?Be.header.signInPlayingLabel:Be.header.signInLabel}),A.jsx("button",{"data-loc":"client/src/components/kin/KinHeader.tsx:117",type:"button",className:"hd__menu-btn","data-sq":!0,"aria-expanded":l,"aria-controls":"kin-mobile-nav","aria-label":l?Be.header.mobileMenuCloseLabel:Be.header.mobileMenuLabel,onClick:()=>c(p=>!p),children:A.jsxs("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:130",className:"hd__menu-lines","aria-hidden":"true",children:[A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:131"}),A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:132"})]})}),A.jsx("a",{"data-loc":"client/src/components/kin/KinHeader.tsx:136",className:"hd__btn hd__btn--main",href:Be.header.ctaHref,"data-sq":!0,onClick:p=>f(p,Be.header.ctaHref,"raven"),children:Be.header.ctaLabel})]})}),l?A.jsxs(A.Fragment,{children:[A.jsx("div",{"data-loc":"client/src/components/kin/KinHeader.tsx:151",className:"kin-mobile-drawer-backdrop",onClick:()=>c(!1),"aria-hidden":"true"}),A.jsxs("nav",{"data-loc":"client/src/components/kin/KinHeader.tsx:156",id:"kin-mobile-nav",className:"kin-mobile-drawer","aria-label":Be.header.navLabel,children:[A.jsxs("div",{"data-loc":"client/src/components/kin/KinHeader.tsx:161",className:"kin-mobile-drawer__status",children:[A.jsxs("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:162",style:{display:"inline-flex",alignItems:"center",gap:8},children:[A.jsx("i",{"data-loc":"client/src/components/kin/KinHeader.tsx:163",className:"hd__dot","aria-hidden":"true"}),Be.header.statusLabel]}),A.jsx("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:166",style:{color:"var(--lavender)",fontSize:12},children:Be.hero.badge})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinHeader.tsx:171",className:"kin-mobile-drawer__links",children:[A.jsxs("a",{"data-loc":"client/src/components/kin/KinHeader.tsx:172",className:"kin-mobile-drawer__link",href:"#os",onClick:p=>f(p,"#os"),children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:177",children:Be.header.osLinkLabel}),A.jsx("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:178",className:"ico-flip","aria-hidden":"true",children:"↘"})]}),Be.header.navLinks.map(p=>A.jsxs("a",{"data-loc":"client/src/components/kin/KinHeader.tsx:183",className:"kin-mobile-drawer__link",href:p.href,onClick:m=>f(m,p.href,p.action==="modal"?p.modal:void 0),children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:195",children:p.label}),A.jsx("span",{"data-loc":"client/src/components/kin/KinHeader.tsx:196",className:p.action==="modal"?"ico-flip":void 0,"aria-hidden":"true",children:p.action==="modal"?"↗":"↘"})]},p.id))]}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinHeader.tsx:206",className:"kin-mobile-drawer__actions",children:[A.jsx("button",{"data-loc":"client/src/components/kin/KinHeader.tsx:207",type:"button",className:"kin-btn kin-btn--secondary",onClick:()=>{c(!1),i()},children:s?Be.header.signInPlayingLabel:Be.header.signInLabel}),A.jsx("a",{"data-loc":"client/src/components/kin/KinHeader.tsx:219",className:"kin-btn kin-btn--primary",href:Be.header.ctaHref,onClick:p=>f(p,Be.header.ctaHref,"raven"),children:Be.header.ctaLabel})]})]})]}):null]})}function zM(){const[r,e]=Be.hero.pixelTitleLines;return A.jsxs("div",{"data-loc":"client/src/components/kin/KinStage.tsx:7",className:"stage","data-stage":!0,"aria-hidden":"true",children:[A.jsxs("p",{"data-loc":"client/src/components/kin/KinStage.tsx:8",className:"hero__title",children:[A.jsx("span",{"data-loc":"client/src/components/kin/KinStage.tsx:9",children:r})," ",A.jsx("span",{"data-loc":"client/src/components/kin/KinStage.tsx:9",children:e})]}),A.jsx("div",{"data-loc":"client/src/components/kin/KinStage.tsx:11",className:"stage__fallback","aria-hidden":"true"}),A.jsxs("div",{"data-loc":"client/src/components/kin/KinStage.tsx:12",className:"frame-head","data-frame-head":!0,children:[A.jsxs("span",{"data-loc":"client/src/components/kin/KinStage.tsx:13",className:"badge","data-sq":!0,children:[A.jsx("i",{"data-loc":"client/src/components/kin/KinStage.tsx:14",className:"badge__dot","aria-hidden":"true"}),Be.os.frameBadge]}),A.jsxs("p",{"data-loc":"client/src/components/kin/KinStage.tsx:17",className:"frame-head__title",children:[Be.os.frameTitlePrimary," ",A.jsx("span",{"data-loc":"client/src/components/kin/KinStage.tsx:19",children:Be.os.frameTitleSecondary})]})]})]})}function HM({onOpenPortal:r}){const{episodesPanel:e,rememberedPanel:i,storagePanel:s}=Be.memory,[l,c]=et.useState(i.defaultRange),[f,p]=et.useState(!1),[m,h]=et.useState(!0),_=et.useRef({}),v=i.datasets[l];et.useEffect(()=>{if(!f)return;let R=0,y=0;return R=window.requestAnimationFrame(()=>{y=window.requestAnimationFrame(()=>{h(!0)})}),()=>{window.cancelAnimationFrame(R),window.cancelAnimationFrame(y)}},[l,f]);const g=R=>{R!==l&&(p(!0),h(!1),c(R))},x=(R,y)=>{const S=i.ranges,O="ArrowLeft",D="ArrowRight";if(R.key===O){R.preventDefault();const w=S[(y+1)%S.length];g(w),_.current[w]?.focus()}else if(R.key===D){R.preventDefault();const w=S[(y-1+S.length)%S.length];g(w),_.current[w]?.focus()}},M=R=>R.toLocaleString(Be.locale.numberLocale);return A.jsx("section",{"data-loc":"client/src/components/kin/MemorySection.tsx:70",className:"screen screen--right",id:"memory","data-screen":"memory",children:A.jsxs("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:75",className:"screen__col",children:[A.jsxs("header",{"data-loc":"client/src/components/kin/MemorySection.tsx:76",className:"screen__head","data-reveal":!0,"data-depth":"0.04",children:[A.jsxs("p",{"data-loc":"client/src/components/kin/MemorySection.tsx:77",className:"screen__eyebrow",children:[A.jsxs("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:78",className:"badge","data-sq":!0,children:[A.jsx("i",{"data-loc":"client/src/components/kin/MemorySection.tsx:79",className:"badge__dot","aria-hidden":"true"}),Be.memory.badge]}),A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:82",children:Be.memory.eyebrow})]}),A.jsxs("h2",{"data-loc":"client/src/components/kin/MemorySection.tsx:84",className:"screen__title",children:[Be.memory.titlePrimary," ",A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:86",className:"screen__sub",children:Be.memory.titleSecondary})]}),A.jsx("p",{"data-loc":"client/src/components/kin/MemorySection.tsx:90",className:"screen__text",children:Be.memory.body})]}),A.jsx("ul",{"data-loc":"client/src/components/kin/MemorySection.tsx:93",className:"chips","data-reveal":!0,"data-depth":"0.06",children:Be.memory.chips.map(R=>A.jsx("li",{"data-loc":"client/src/components/kin/MemorySection.tsx:95",className:"chip","data-sq":!0,children:R.label},R.label))}),A.jsxs("article",{"data-loc":"client/src/components/kin/MemorySection.tsx:101",className:"panel","data-sq":!0,"data-reveal":!0,"data-depth":"0.08",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:102",className:"panel__head",children:[A.jsx("h3",{"data-loc":"client/src/components/kin/MemorySection.tsx:103",className:"panel__title",children:e.title}),A.jsx("a",{"data-loc":"client/src/components/kin/MemorySection.tsx:104",href:e.allEpisodesUrl,target:"_blank",rel:"noopener noreferrer",className:"badge badge--yellow","data-sq":!0,children:e.openAllLabel})]}),A.jsx("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:114",className:"raven-episodes",children:e.items.map(R=>A.jsxs("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:116",className:"raven-episode-card","data-sq":!0,children:[A.jsxs("button",{"data-loc":"client/src/components/kin/MemorySection.tsx:117",type:"button",className:"raven-episode-card__main",onClick:()=>r(R.href,`RAVEN 17 · ${R.title}`),children:[A.jsx("img",{"data-loc":"client/src/components/kin/MemorySection.tsx:122",src:R.thumbUrl,alt:R.title,width:160,height:90,loading:"lazy",decoding:"async",className:"raven-episode-card__thumb"}),A.jsxs("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:131",className:"raven-episode-card__info",children:[A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:132",className:"raven-episode-card__num",children:R.number}),A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:133",className:"raven-episode-card__title",children:R.title}),A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:134",className:"raven-episode-card__sub",children:R.subtitle})]})]}),A.jsx("a",{"data-loc":"client/src/components/kin/MemorySection.tsx:137",href:R.href,target:"_blank",rel:"noopener noreferrer",className:"raven-episode-card__ext","aria-label":`${R.title} — ${e.badge}`,children:A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:144",className:"ico-flip","aria-hidden":"true",children:"↗"})})]},R.number))})]}),A.jsxs("article",{"data-loc":"client/src/components/kin/MemorySection.tsx:153",className:"panel","data-sq":!0,"data-reveal":!0,"data-depth":"0.1",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:154",className:"panel__head",children:[A.jsx("h3",{"data-loc":"client/src/components/kin/MemorySection.tsx:155",className:"panel__title",children:i.title}),A.jsx("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:156",className:"seg","data-sq":!0,role:"tablist","aria-label":i.rangeAriaLabel,children:i.ranges.map((R,y)=>{const S=R===l;return A.jsx("button",{"data-loc":"client/src/components/kin/MemorySection.tsx:165",ref:O=>{_.current[R]=O},className:`seg__btn${S?" is-on":""}`,"data-sq":!0,role:"tab","aria-selected":S,tabIndex:S?0:-1,type:"button","data-range":R,onClick:()=>g(R),onKeyDown:O=>x(O,y),children:i.rangeLabels[R]},R)})})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:187",className:"bars",role:"tabpanel","aria-label":`${i.title} — ${i.rangeLabels[l]}`,children:[A.jsx("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:192",className:`bars__plot${m?" is-grown":""}`,"aria-hidden":"true",children:v.values.map((R,y)=>{const S=y===v.now?"now":y<v.now&&R>10?"on":"";return A.jsx("i",{"data-loc":"client/src/components/kin/MemorySection.tsx:204",className:S||void 0,style:{"--h":R,"--j":y}},`${l}-${y}`)})}),A.jsx("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:212",className:"bars__axis",children:v.axis.map(R=>A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:214",className:R===i.nowLabel?"is-now":void 0,children:R},`${l}-${R}`))})]}),A.jsx("p",{"data-loc":"client/src/components/kin/MemorySection.tsx:226",className:"panel__note",children:f?A.jsxs(A.Fragment,{children:[A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:229",children:M(v.keptCount)})," ",i.keptSuffix," ·"," ",A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:231",children:M(v.forgottenCount)})," ",i.forgottenSuffix]}):A.jsxs(A.Fragment,{children:[A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:236","data-count":String(v.keptCount),children:M(v.keptCount)})," ",i.keptSuffix," ·"," ",A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:240","data-count":String(v.forgottenCount),children:M(v.forgottenCount)})," ",i.forgottenSuffix]})},l)]}),A.jsxs("article",{"data-loc":"client/src/components/kin/MemorySection.tsx:249",className:"panel","data-sq":!0,"data-reveal":!0,"data-depth":"0.1",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:250",className:"panel__head",children:[A.jsx("h3",{"data-loc":"client/src/components/kin/MemorySection.tsx:251",className:"panel__title",children:s.title}),A.jsx("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:252",className:"badge badge--quiet","data-sq":!0,children:s.badge})]}),A.jsx("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:256",className:"track","aria-hidden":"true",children:A.jsx("i",{"data-loc":"client/src/components/kin/MemorySection.tsx:257",style:{"--w":s.devicePercent,"--c":"var(--lavender)"}})}),A.jsxs("div",{"data-loc":"client/src/components/kin/MemorySection.tsx:266",className:"legend",children:[A.jsxs("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:267",children:[A.jsx("i",{"data-loc":"client/src/components/kin/MemorySection.tsx:268",style:{"--c":"var(--lavender)"}}),s.deviceLabel]}),A.jsxs("span",{"data-loc":"client/src/components/kin/MemorySection.tsx:271",children:[A.jsx("i",{"data-loc":"client/src/components/kin/MemorySection.tsx:272",style:{"--c":"var(--fill-3)"}}),s.cloudLabel]})]}),A.jsx("ul",{"data-loc":"client/src/components/kin/MemorySection.tsx:276",className:"chips",children:s.chips.map(R=>A.jsxs("li",{"data-loc":"client/src/components/kin/MemorySection.tsx:278",className:"chip","data-sq":!0,children:[R.label,R.kbd?A.jsx("kbd",{"data-loc":"client/src/components/kin/MemorySection.tsx:280","data-sq":!0,children:R.kbd}):null]},R.label))})]})]})})}function kM(){return A.jsxs("section",{"data-loc":"client/src/components/kin/OsSection.tsx:6",className:"os",id:"os","data-screen":"os","aria-labelledby":"os-title",children:[A.jsx("h2",{"data-loc":"client/src/components/kin/OsSection.tsx:12",className:"sr-only",id:"os-title",children:Be.os.srHeading}),A.jsxs("div",{"data-loc":"client/src/components/kin/OsSection.tsx:15",className:"os__pin",children:[Be.os.gallery.map(r=>A.jsxs("figure",{"data-loc":"client/src/components/kin/OsSection.tsx:17",className:`ow ow--img ${r.className}`,"data-at":String(r.at),"data-drift":String(r.drift),"data-sq":!0,children:[A.jsx("img",{"data-loc":"client/src/components/kin/OsSection.tsx:24",className:"ph",src:r.src,alt:r.alt,width:640,height:430,decoding:"async","data-sq":!0}),A.jsxs("figcaption",{"data-loc":"client/src/components/kin/OsSection.tsx:33",children:[r.caption," ",A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:34",children:r.count})]})]},r.id)),A.jsxs("div",{"data-loc":"client/src/components/kin/OsSection.tsx:39",className:"ow ow--add","data-at":".50","data-drift":"18","data-sq":!0,children:[A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:40",children:Be.os.addImageLabel}),A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:41",className:"lkey","data-sq":!0,"aria-hidden":"true",children:A.jsx("i",{"data-loc":"client/src/components/kin/OsSection.tsx:42",className:"plus"})})]}),A.jsx("div",{"data-loc":"client/src/components/kin/OsSection.tsx:46",className:"ow ow--tools","data-at":".40","data-drift":"9","data-sq":!0,children:Be.os.toolbarChips.map(r=>A.jsxs("span",{"data-loc":"client/src/components/kin/OsSection.tsx:48",className:"lchip","data-sq":!0,children:[r.label,r.kbd?A.jsx("kbd",{"data-loc":"client/src/components/kin/OsSection.tsx:50","data-sq":!0,children:r.kbd}):null]},r.label))}),A.jsxs("article",{"data-loc":"client/src/components/kin/OsSection.tsx:55",className:"ow ow--chart","data-at":".46","data-drift":"14","data-sq":!0,children:[A.jsxs("div",{"data-loc":"client/src/components/kin/OsSection.tsx:61",className:"ow__head",children:[A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:62",children:Be.os.focusChart.title}),A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:63",className:"ow__up",children:Be.os.focusChart.delta})]}),A.jsx("div",{"data-loc":"client/src/components/kin/OsSection.tsx:65",className:"minibars","aria-hidden":"true",children:Be.os.focusChart.bars.map((r,e)=>A.jsx("i",{"data-loc":"client/src/components/kin/OsSection.tsx:67",className:e===Be.os.focusChart.nowIndex?"now":void 0,style:{"--h":r}},e))}),A.jsxs("div",{"data-loc":"client/src/components/kin/OsSection.tsx:76",className:"minibars__axis",children:[A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:77",children:Be.os.focusChart.axisStart}),A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:78",children:Be.os.focusChart.axisEnd})]})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/OsSection.tsx:82",className:"ow ow--composer","data-at":".58","data-drift":"6","data-sq":!0,children:[A.jsxs("p",{"data-loc":"client/src/components/kin/OsSection.tsx:88",className:"composer__text","data-type":Be.os.composer.typedPrompt,children:[A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:92","data-typed":!0,children:Be.os.composer.placeholder}),A.jsx("i",{"data-loc":"client/src/components/kin/OsSection.tsx:93",className:"caret-text","aria-hidden":"true"})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/OsSection.tsx:95",className:"composer__bar",children:[A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:96",className:"lkey","data-sq":!0,"aria-hidden":"true",children:A.jsx("i",{"data-loc":"client/src/components/kin/OsSection.tsx:97",className:"plus"})}),Be.os.composer.chips.map(r=>A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:100",className:"lchip","data-sq":!0,children:r},r)),A.jsxs("span",{"data-loc":"client/src/components/kin/OsSection.tsx:104",className:"composer__end",children:[A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:105",className:"lkey","data-sq":!0,"aria-hidden":"true",children:A.jsx("i",{"data-loc":"client/src/components/kin/OsSection.tsx:106",className:"mic"})}),A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:108",className:"lkey lkey--send","data-sq":!0,"aria-hidden":"true",children:A.jsx("i",{"data-loc":"client/src/components/kin/OsSection.tsx:109",className:"arrow arrow--up"})})]})]}),A.jsx("i",{"data-loc":"client/src/components/kin/OsSection.tsx:113",className:"composer__glow","aria-hidden":"true"})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/OsSection.tsx:116",className:"ow ow--toast","data-at":".72","data-drift":"11","data-sq":!0,role:"status",children:[A.jsx("span",{"data-loc":"client/src/components/kin/OsSection.tsx:123",className:"done","aria-hidden":"true"}),Be.os.toastText]})]})]})}function VM({expanded:r,onToggleExpanded:e,forcePauseSignal:i,onPlayingChange:s}){const l=Be.raven.audioPlayer,c=l.tracks,f=et.useRef(null),[p,m]=et.useState(0),[h,_]=et.useState(!1),[v,g]=et.useState(!1),[x,M]=et.useState(.5),R=typeof window<"u"&&!!window.RavenPage,y=c[p]??c[0];et.useEffect(()=>{s(h),window.RavenArchiveAudio?.hold?.("kin-soundtrack",h)},[h,s]),et.useEffect(()=>{const D=f.current;D&&(D.volume=x,D.muted=v)},[x,v]),et.useEffect(()=>{if(i===0)return;const D=f.current;D&&!D.paused&&D.pause()},[i]);const S=(D,w)=>{const P=(D+c.length)%c.length;m(P);const N=f.current;if(!N)return;const I=c[P];N.src!==I.url&&(N.src=I.url),w?N.play().then(()=>_(!0)).catch(()=>_(!1)):(N.pause(),_(!1))},O=()=>{const D=f.current;if(D){if(h){D.pause(),_(!1);return}D.src||(D.src=y.url),D.play().then(()=>_(!0)).catch(()=>_(!1))}};return R&&!r?A.jsx("audio",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:96",ref:f,preload:"none",onEnded:()=>S(p+1,!0),onPause:()=>_(!1),onPlay:()=>_(!0)}):A.jsxs("aside",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:107",className:`raven-dock${r?" is-expanded":""}`,role:"region","aria-label":l.regionLabel,"data-sq":!0,children:[A.jsx("audio",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:113",ref:f,preload:"none",onEnded:()=>S(p+1,!0),onPause:()=>_(!1),onPlay:()=>_(!0)}),A.jsxs("div",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:121",className:"raven-dock__compact",children:[A.jsxs("button",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:122",type:"button",className:`raven-dock__play${h?" is-playing":""}`,onClick:O,"aria-pressed":h,"aria-label":h?l.pauseLabel:l.playLabel,children:[A.jsx("span",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:129",className:"raven-dock__dot","aria-hidden":"true"}),A.jsx("span",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:130",children:h?l.pauseLabel:l.playLabel})]}),A.jsxs("button",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:133",type:"button",className:"raven-dock__meta",onClick:e,"aria-expanded":r,"aria-label":r?l.collapseLabel:l.expandLabel,children:[A.jsxs("span",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:140",className:"raven-dock__count",children:[p+1,"/",c.length]}),A.jsx("bdi",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:143",className:"raven-dock__title",dir:"ltr",children:y.title})]}),A.jsx("button",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:148",type:"button",className:"raven-dock__chevron",onClick:e,"aria-expanded":r,"aria-label":r?l.collapseLabel:l.expandLabel,children:r?"×":"♪"})]}),r?A.jsxs("div",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:160",className:"raven-dock__panel",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:161",className:"raven-dock__controls",children:[A.jsx("button",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:162",type:"button",className:"raven-dock__btn",onClick:()=>S(p-1,h),children:l.prevLabel}),A.jsx("button",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:169",type:"button",className:"raven-dock__btn raven-dock__btn--primary",onClick:O,"aria-pressed":h,children:h?l.pauseLabel:l.playLabel}),A.jsx("button",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:177",type:"button",className:"raven-dock__btn",onClick:()=>S(p+1,h),children:l.nextLabel})]}),A.jsxs("label",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:186",className:"raven-dock__field",children:[A.jsx("span",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:187",children:l.selectTrackLabel}),A.jsx("select",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:188",className:"raven-dock__select",value:p,onChange:D=>S(Number(D.target.value),!0),"aria-label":l.selectTrackLabel,children:c.map((D,w)=>A.jsx("option",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:195",value:w,children:`${w+1}. ${D.title}`},D.url))})]}),A.jsxs("div",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:202",className:"raven-dock__bottom",children:[A.jsxs("label",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:203",className:"raven-dock__vol",children:[A.jsx("span",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:204",children:l.volumeLabel}),A.jsx("input",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:205",type:"range",min:0,max:1,step:.05,value:v?0:x,onChange:D=>{const w=Number(D.target.value);M(w),v&&w>0&&g(!1)},"aria-label":l.volumeLabel})]}),A.jsx("button",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:220",type:"button",className:"raven-dock__btn",onClick:()=>g(D=>!D),"aria-pressed":v,children:v?l.unmuteLabel:l.muteLabel}),A.jsx("a",{"data-loc":"client/src/components/kin/RavenAudioPlayer.tsx:229",className:"raven-dock__download",href:y.url,download:y.downloadName,target:"_blank",rel:"noopener noreferrer",children:l.downloadLabel})]})]}):null]})}function GM({onOpenPortal:r}){const{raven:e}=Be;return A.jsx("section",{"data-loc":"client/src/components/kin/RavenSection.tsx:11",className:"screen screen--left screen--raven",id:"raven","data-screen":"raven",children:A.jsxs("div",{"data-loc":"client/src/components/kin/RavenSection.tsx:16",className:"screen__col",children:[A.jsxs("header",{"data-loc":"client/src/components/kin/RavenSection.tsx:17",className:"screen__head","data-reveal":!0,"data-depth":"0.04",children:[A.jsxs("p",{"data-loc":"client/src/components/kin/RavenSection.tsx:18",className:"screen__eyebrow",children:[A.jsxs("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:19",className:"badge","data-sq":!0,children:[A.jsx("i",{"data-loc":"client/src/components/kin/RavenSection.tsx:20",className:"badge__dot badge__dot--live","aria-hidden":"true"}),e.badge]}),A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:26",children:e.eyebrow})]}),A.jsxs("h2",{"data-loc":"client/src/components/kin/RavenSection.tsx:28",className:"screen__title",children:[e.titlePrimary," ",A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:30",className:"screen__sub",children:e.titleSecondary})]}),A.jsx("p",{"data-loc":"client/src/components/kin/RavenSection.tsx:32",className:"screen__text",children:e.body})]}),A.jsx("ul",{"data-loc":"client/src/components/kin/RavenSection.tsx:35",className:"chips","data-reveal":!0,"data-depth":"0.06",children:e.chips.map(i=>A.jsx("li",{"data-loc":"client/src/components/kin/RavenSection.tsx:37",className:"chip","data-sq":!0,children:i.label},i.label))}),A.jsxs("article",{"data-loc":"client/src/components/kin/RavenSection.tsx:43",className:"panel","data-sq":!0,"data-reveal":!0,"data-depth":"0.1",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/RavenSection.tsx:44",className:"panel__head",children:[A.jsx("h3",{"data-loc":"client/src/components/kin/RavenSection.tsx:45",className:"panel__title",children:e.hallPanel.title}),A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:46",className:"badge badge--yellow","data-sq":!0,children:e.hallPanel.badge})]}),A.jsxs("button",{"data-loc":"client/src/components/kin/RavenSection.tsx:51",type:"button",className:"raven-poster raven-poster--btn","data-sq":!0,onClick:()=>r(e.url,e.hallPanel.title),"aria-label":e.hallPanel.primaryCta,children:[A.jsx("img",{"data-loc":"client/src/components/kin/RavenSection.tsx:58",src:e.posterUrl,alt:e.posterAlt,width:1200,height:630,loading:"lazy",decoding:"async"}),A.jsxs("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:66",className:"raven-poster__overlay","aria-hidden":"true",children:[A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:67",className:"raven-poster__tag",children:"RAVEN · HALL 1"}),A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:68",children:e.hallPanel.primaryCta})]})]}),A.jsx("p",{"data-loc":"client/src/components/kin/RavenSection.tsx:72",className:"panel__text",children:e.hallPanel.tagline}),A.jsxs("div",{"data-loc":"client/src/components/kin/RavenSection.tsx:74",className:"raven-actions",children:[A.jsx("button",{"data-loc":"client/src/components/kin/RavenSection.tsx:75",type:"button",className:"kin-btn kin-btn--primary","data-sq":!0,onClick:()=>r(e.url,e.hallPanel.title),children:e.hallPanel.primaryCta}),A.jsxs("a",{"data-loc":"client/src/components/kin/RavenSection.tsx:83",href:e.url,target:"_blank",rel:"noopener noreferrer",className:"kin-btn kin-btn--secondary","data-sq":!0,children:[A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:90",children:e.hallPanel.externalCta}),A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:91",className:"ico-flip","aria-hidden":"true",children:"↗"})]})]}),A.jsx("p",{"data-loc":"client/src/components/kin/RavenSection.tsx:97",className:"panel__note",children:e.hallPanel.note})]}),A.jsxs("article",{"data-loc":"client/src/components/kin/RavenSection.tsx:100",className:"panel","data-sq":!0,"data-reveal":!0,"data-depth":"0.1",children:[A.jsxs("div",{"data-loc":"client/src/components/kin/RavenSection.tsx:101",className:"panel__head",children:[A.jsx("h3",{"data-loc":"client/src/components/kin/RavenSection.tsx:102",className:"panel__title",children:e.worldsPanel.title}),A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:103",className:"badge badge--quiet","data-sq":!0,children:e.worldsPanel.badge})]}),A.jsx("div",{"data-loc":"client/src/components/kin/RavenSection.tsx:108",className:"raven-worlds",children:e.worldsPanel.links.map(i=>A.jsxs("div",{"data-loc":"client/src/components/kin/RavenSection.tsx:110",className:"raven-world-row","data-sq":!0,children:[A.jsxs("button",{"data-loc":"client/src/components/kin/RavenSection.tsx:111",type:"button",className:"raven-world-link raven-world-link--btn",onClick:()=>r(i.href,i.title),children:[A.jsxs("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:116",className:"raven-world-link__copy",children:[A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:117",className:"raven-world-link__title",children:i.title}),A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:118",className:"raven-world-link__sub",children:i.subtitle})]}),A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:120",className:"raven-world-link__pill",children:e.worldsPanel.openHereLabel})]}),A.jsx("a",{"data-loc":"client/src/components/kin/RavenSection.tsx:124",href:i.href,target:"_blank",rel:"noopener noreferrer",className:"raven-world-row__ext","aria-label":`${i.title} — ${e.hallPanel.externalCta}`,children:A.jsx("span",{"data-loc":"client/src/components/kin/RavenSection.tsx:131",className:"ico-flip","aria-hidden":"true",children:"↗"})})]},i.id))})]})]})})}const hp="186",XM=0,P_=1,WM=2,$c=1,qM=2,Qo=3,Vs=0,ai=1,ta=2,ia=0,el=1,Mh=2,I_=3,F_=4,YM=5,Br=100,jM=101,KM=102,ZM=103,QM=104,JM=200,$M=201,eb=202,tb=203,px=204,mx=205,nb=206,ib=207,ab=208,sb=209,rb=210,ob=211,lb=212,cb=213,ub=214,bh=0,Eh=1,Th=2,il=3,Ah=4,Rh=5,wh=6,Ch=7,gx=0,fb=1,db=2,aa=0,pp=1,mp=2,gp=3,_p=4,vp=5,xp=6,Sp=7,_x=300,Gs=301,Gr=302,Pd=303,Id=304,gu=306,Nh=1e3,ki=1001,Dh=1002,fn=1003,hb=1004,bc=1005,Un=1006,Fd=1007,zs=1008,Ni=1009,vx=1010,xx=1011,al=1012,yp=1013,sa=1014,ii=1015,kn=1016,Mp=1017,bp=1018,sl=1020,Sx=35902,yx=35899,Mx=1021,bx=1022,jn=1023,La=1026,Hs=1027,Ex=1028,Ep=1029,Xs=1030,Tp=1031,Ap=1033,eu=33776,tu=33777,nu=33778,iu=33779,Lh=35840,Uh=35841,Oh=35842,Ph=35843,Ih=36196,Fh=37492,Bh=37496,zh=37488,Hh=37489,ru=37490,kh=37491,Vh=37808,Gh=37809,Xh=37810,Wh=37811,qh=37812,Yh=37813,jh=37814,Kh=37815,Zh=37816,Qh=37817,Jh=37818,$h=37819,ep=37820,tp=37821,np=36492,ip=36494,ap=36495,sp=36283,rp=36284,ou=36285,op=36286,pb=3200,B_=0,mb=1,ds="",Yn="srgb",lu="srgb-linear",cu="linear",Gt="srgb",Bd=7680,gb=519,_b=512,vb=513,xb=514,Rp=515,Sb=516,yb=517,wp=518,Mb=519,bb=35044,z_="300 es",na=2e3,uu=2001;function Eb(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function fu(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function Tb(){const r=fu("canvas");return r.style.display="block",r}const H_={};function k_(...r){const e="THREE."+r.shift();console.log(e,...r)}function Tx(r){const e=r[0];if(typeof e=="string"&&e.startsWith("TSL:")){const i=r[1];i&&i.isStackTrace?r[0]+=" "+i.getLocation():r[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return r}function ft(...r){r=Tx(r);const e="THREE."+r.shift();{const i=r[0];i&&i.isStackTrace?console.warn(i.getError(e)):console.warn(e,...r)}}function zt(...r){r=Tx(r);const e="THREE."+r.shift();{const i=r[0];i&&i.isStackTrace?console.error(i.getError(e)):console.error(e,...r)}}function kr(...r){const e=r.join(" ");e in H_||(H_[e]=!0,ft(...r))}function Ab(r,e,i){return new Promise(function(s,l){function c(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:l();break;case r.TIMEOUT_EXPIRED:setTimeout(c,i);break;default:s()}}setTimeout(c,i)})}const Rb={[bh]:Eh,[Th]:wh,[Ah]:Ch,[il]:Rh,[Eh]:bh,[wh]:Th,[Ch]:Ah,[Rh]:il};class qs{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});const s=this._listeners;s[e]===void 0&&(s[e]=[]),s[e].indexOf(i)===-1&&s[e].push(i)}hasEventListener(e,i){const s=this._listeners;return s===void 0?!1:s[e]!==void 0&&s[e].indexOf(i)!==-1}removeEventListener(e,i){const s=this._listeners;if(s===void 0)return;const l=s[e];if(l!==void 0){const c=l.indexOf(i);c!==-1&&l.splice(c,1)}}dispatchEvent(e){const i=this._listeners;if(i===void 0)return;const s=i[e.type];if(s!==void 0){e.target=this;const l=s.slice(0);for(let c=0,f=l.length;c<f;c++)l[c].call(this,e);e.target=null}}}const Fn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let V_=1234567;const tl=Math.PI/180,rl=180/Math.PI;function qr(){const r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(Fn[r&255]+Fn[r>>8&255]+Fn[r>>16&255]+Fn[r>>24&255]+"-"+Fn[e&255]+Fn[e>>8&255]+"-"+Fn[e>>16&15|64]+Fn[e>>24&255]+"-"+Fn[i&63|128]+Fn[i>>8&255]+"-"+Fn[i>>16&255]+Fn[i>>24&255]+Fn[s&255]+Fn[s>>8&255]+Fn[s>>16&255]+Fn[s>>24&255]).toLowerCase()}function Rt(r,e,i){return Math.max(e,Math.min(i,r))}function Cp(r,e){return(r%e+e)%e}function wb(r,e,i,s,l){return s+(r-e)*(l-s)/(i-e)}function Cb(r,e,i){return r!==e?(i-r)/(e-r):0}function nl(r,e,i){return(1-i)*r+i*e}function Nb(r,e,i,s){return nl(r,e,1-Math.exp(-i*s))}function Db(r,e=1){return e-Math.abs(Cp(r,e*2)-e)}function Lb(r,e,i){return r<=e?0:r>=i?1:(r=(r-e)/(i-e),r*r*(3-2*r))}function Ub(r,e,i){return r<=e?0:r>=i?1:(r=(r-e)/(i-e),r*r*r*(r*(r*6-15)+10))}function Ob(r,e){return r+Math.floor(Math.random()*(e-r+1))}function Pb(r,e){return r+Math.random()*(e-r)}function Ib(r){return r*(.5-Math.random())}function Fb(r){r!==void 0&&(V_=r);let e=V_+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Bb(r){return r*tl}function zb(r){return r*rl}function Hb(r){return r>0&&Number.isInteger(r)&&2**Math.round(Math.log2(r))===r}function kb(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function Vb(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function Gb(r,e,i,s,l){const c=Math.cos,f=Math.sin,p=c(i/2),m=f(i/2),h=c((e+s)/2),_=f((e+s)/2),v=c((e-s)/2),g=f((e-s)/2),x=c((s-e)/2),M=f((s-e)/2);switch(l){case"XYX":r.set(p*_,m*v,m*g,p*h);break;case"YZY":r.set(m*g,p*_,m*v,p*h);break;case"ZXZ":r.set(m*v,m*g,p*_,p*h);break;case"XZX":r.set(p*_,m*M,m*x,p*h);break;case"YXY":r.set(m*x,p*_,m*M,p*h);break;case"ZYZ":r.set(m*M,m*x,p*_,p*h);break;default:ft("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+l)}}function zr(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:case Uint8ClampedArray:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Wn(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}const G_={DEG2RAD:tl,RAD2DEG:rl,generateUUID:qr,clamp:Rt,euclideanModulo:Cp,mapLinear:wb,inverseLerp:Cb,lerp:nl,damp:Nb,pingpong:Db,smoothstep:Lb,smootherstep:Ub,randInt:Ob,randFloat:Pb,randFloatSpread:Ib,seededRandom:Fb,degToRad:Bb,radToDeg:zb,isPowerOfTwo:Hb,ceilPowerOfTwo:kb,floorPowerOfTwo:Vb,setQuaternionFromProperEuler:Gb,normalize:Wn,denormalize:zr},Pp=class Pp{constructor(e=0,i=0){this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const i=this.x,s=this.y,l=e.elements;return this.x=l[0]*i+l[3]*s+l[6],this.y=l[1]*i+l[4]*s+l[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=Rt(this.x,e.x,i.x),this.y=Rt(this.y,e.y,i.y),this}clampScalar(e,i){return this.x=Rt(this.x,e,i),this.y=Rt(this.y,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Rt(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(Rt(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y;return i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){const s=Math.cos(i),l=Math.sin(i),c=this.x-e.x,f=this.y-e.y;return this.x=c*s-f*l+e.x,this.y=c*l+f*s+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Pp.prototype.isVector2=!0;let st=Pp;class Yr{constructor(e=0,i=0,s=0,l=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=s,this._w=l}static slerpFlat(e,i,s,l,c,f,p){let m=s[l+0],h=s[l+1],_=s[l+2],v=s[l+3],g=c[f+0],x=c[f+1],M=c[f+2],R=c[f+3];if(v!==R||m!==g||h!==x||_!==M){let y=m*g+h*x+_*M+v*R;y<0&&(g=-g,x=-x,M=-M,R=-R,y=-y);let S=1-p;if(y<.9995){const O=Math.acos(y),D=Math.sin(O);S=Math.sin(S*O)/D,p=Math.sin(p*O)/D,m=m*S+g*p,h=h*S+x*p,_=_*S+M*p,v=v*S+R*p}else{m=m*S+g*p,h=h*S+x*p,_=_*S+M*p,v=v*S+R*p;const O=1/Math.sqrt(m*m+h*h+_*_+v*v);m*=O,h*=O,_*=O,v*=O}}e[i]=m,e[i+1]=h,e[i+2]=_,e[i+3]=v}static multiplyQuaternionsFlat(e,i,s,l,c,f){const p=s[l],m=s[l+1],h=s[l+2],_=s[l+3],v=c[f],g=c[f+1],x=c[f+2],M=c[f+3];return e[i]=p*M+_*v+m*x-h*g,e[i+1]=m*M+_*g+h*v-p*x,e[i+2]=h*M+_*x+p*g-m*v,e[i+3]=_*M-p*v-m*g-h*x,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,s,l){return this._x=e,this._y=i,this._z=s,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){const s=e._x,l=e._y,c=e._z,f=e._order,p=Math.cos,m=Math.sin,h=p(s/2),_=p(l/2),v=p(c/2),g=m(s/2),x=m(l/2),M=m(c/2);switch(f){case"XYZ":this._x=g*_*v+h*x*M,this._y=h*x*v-g*_*M,this._z=h*_*M+g*x*v,this._w=h*_*v-g*x*M;break;case"YXZ":this._x=g*_*v+h*x*M,this._y=h*x*v-g*_*M,this._z=h*_*M-g*x*v,this._w=h*_*v+g*x*M;break;case"ZXY":this._x=g*_*v-h*x*M,this._y=h*x*v+g*_*M,this._z=h*_*M+g*x*v,this._w=h*_*v-g*x*M;break;case"ZYX":this._x=g*_*v-h*x*M,this._y=h*x*v+g*_*M,this._z=h*_*M-g*x*v,this._w=h*_*v+g*x*M;break;case"YZX":this._x=g*_*v+h*x*M,this._y=h*x*v+g*_*M,this._z=h*_*M-g*x*v,this._w=h*_*v-g*x*M;break;case"XZY":this._x=g*_*v-h*x*M,this._y=h*x*v-g*_*M,this._z=h*_*M+g*x*v,this._w=h*_*v+g*x*M;break;default:ft("Quaternion: .setFromEuler() encountered an unknown order: "+f)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){const s=i/2,l=Math.sin(s);return this._x=e.x*l,this._y=e.y*l,this._z=e.z*l,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(e){const i=e.elements,s=i[0],l=i[4],c=i[8],f=i[1],p=i[5],m=i[9],h=i[2],_=i[6],v=i[10],g=s+p+v;if(g>0){const x=.5/Math.sqrt(g+1);this._w=.25/x,this._x=(_-m)*x,this._y=(c-h)*x,this._z=(f-l)*x}else if(s>p&&s>v){const x=2*Math.sqrt(1+s-p-v);this._w=(_-m)/x,this._x=.25*x,this._y=(l+f)/x,this._z=(c+h)/x}else if(p>v){const x=2*Math.sqrt(1+p-s-v);this._w=(c-h)/x,this._x=(l+f)/x,this._y=.25*x,this._z=(m+_)/x}else{const x=2*Math.sqrt(1+v-s-p);this._w=(f-l)/x,this._x=(c+h)/x,this._y=(m+_)/x,this._z=.25*x}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let s=e.dot(i)+1;return s<1e-8?(s=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=s):(this._x=0,this._y=-e.z,this._z=e.y,this._w=s)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=s),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Rt(this.dot(e),-1,1)))}rotateTowards(e,i){const s=this.angleTo(e);if(s===0)return this;const l=Math.min(1,i/s);return this.slerp(e,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){const s=e._x,l=e._y,c=e._z,f=e._w,p=i._x,m=i._y,h=i._z,_=i._w;return this._x=s*_+f*p+l*h-c*m,this._y=l*_+f*m+c*p-s*h,this._z=c*_+f*h+s*m-l*p,this._w=f*_-s*p-l*m-c*h,this._onChangeCallback(),this}slerp(e,i){let s=e._x,l=e._y,c=e._z,f=e._w,p=this.dot(e);p<0&&(s=-s,l=-l,c=-c,f=-f,p=-p);let m=1-i;if(p<.9995){const h=Math.acos(p),_=Math.sin(h);m=Math.sin(m*h)/_,i=Math.sin(i*h)/_,this._x=this._x*m+s*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+f*i,this._onChangeCallback()}else this._x=this._x*m+s*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+f*i,this.normalize();return this}slerpQuaternions(e,i,s){return this.copy(e).slerp(i,s)}random(){const e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),s=Math.random(),l=Math.sqrt(1-s),c=Math.sqrt(s);return this.set(l*Math.sin(e),l*Math.cos(e),c*Math.sin(i),c*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Ip=class Ip{constructor(e=0,i=0,s=0){this.x=e,this.y=i,this.z=s}set(e,i,s){return s===void 0&&(s=this.z),this.x=e,this.y=i,this.z=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(X_.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(X_.setFromAxisAngle(e,i))}applyMatrix3(e){const i=this.x,s=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[3]*s+c[6]*l,this.y=c[1]*i+c[4]*s+c[7]*l,this.z=c[2]*i+c[5]*s+c[8]*l,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,c=e.elements,f=1/(c[3]*i+c[7]*s+c[11]*l+c[15]);return this.x=(c[0]*i+c[4]*s+c[8]*l+c[12])*f,this.y=(c[1]*i+c[5]*s+c[9]*l+c[13])*f,this.z=(c[2]*i+c[6]*s+c[10]*l+c[14])*f,this}applyQuaternion(e){const i=this.x,s=this.y,l=this.z,c=e.x,f=e.y,p=e.z,m=e.w,h=2*(f*l-p*s),_=2*(p*i-c*l),v=2*(c*s-f*i);return this.x=i+m*h+f*v-p*_,this.y=s+m*_+p*h-c*v,this.z=l+m*v+c*_-f*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const i=this.x,s=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[4]*s+c[8]*l,this.y=c[1]*i+c[5]*s+c[9]*l,this.z=c[2]*i+c[6]*s+c[10]*l,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=Rt(this.x,e.x,i.x),this.y=Rt(this.y,e.y,i.y),this.z=Rt(this.z,e.z,i.z),this}clampScalar(e,i){return this.x=Rt(this.x,e,i),this.y=Rt(this.y,e,i),this.z=Rt(this.z,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Rt(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){const s=e.x,l=e.y,c=e.z,f=i.x,p=i.y,m=i.z;return this.x=l*m-c*p,this.y=c*f-s*m,this.z=s*p-l*f,this}projectOnVector(e){const i=e.lengthSq();if(i===0)return this.set(0,0,0);const s=e.dot(this)/i;return this.copy(e).multiplyScalar(s)}projectOnPlane(e){return zd.copy(this).projectOnVector(e),this.sub(zd)}reflect(e){return this.sub(zd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(Rt(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y,l=this.z-e.z;return i*i+s*s+l*l}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,s){const l=Math.sin(i)*e;return this.x=l*Math.sin(s),this.y=Math.cos(i)*e,this.z=l*Math.cos(s),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,s){return this.x=e*Math.sin(i),this.y=s,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){const i=this.setFromMatrixColumn(e,0).length(),s=this.setFromMatrixColumn(e,1).length(),l=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=s,this.z=l,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,i=Math.random()*2-1,s=Math.sqrt(1-i*i);return this.x=s*Math.cos(e),this.y=i,this.z=s*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ip.prototype.isVector3=!0;let ae=Ip;const zd=new ae,X_=new Yr,Fp=class Fp{constructor(e,i,s,l,c,f,p,m,h){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,s,l,c,f,p,m,h)}set(e,i,s,l,c,f,p,m,h){const _=this.elements;return _[0]=e,_[1]=l,_[2]=p,_[3]=i,_[4]=c,_[5]=m,_[6]=s,_[7]=f,_[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],this}extractBasis(e,i,s){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,c=this.elements,f=s[0],p=s[3],m=s[6],h=s[1],_=s[4],v=s[7],g=s[2],x=s[5],M=s[8],R=l[0],y=l[3],S=l[6],O=l[1],D=l[4],w=l[7],P=l[2],N=l[5],I=l[8];return c[0]=f*R+p*O+m*P,c[3]=f*y+p*D+m*N,c[6]=f*S+p*w+m*I,c[1]=h*R+_*O+v*P,c[4]=h*y+_*D+v*N,c[7]=h*S+_*w+v*I,c[2]=g*R+x*O+M*P,c[5]=g*y+x*D+M*N,c[8]=g*S+x*w+M*I,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],f=e[4],p=e[5],m=e[6],h=e[7],_=e[8];return i*f*_-i*p*h-s*c*_+s*p*m+l*c*h-l*f*m}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],f=e[4],p=e[5],m=e[6],h=e[7],_=e[8],v=_*f-p*h,g=p*m-_*c,x=h*c-f*m,M=i*v+s*g+l*x;if(M===0)return this.set(0,0,0,0,0,0,0,0,0);const R=1/M;return e[0]=v*R,e[1]=(l*h-_*s)*R,e[2]=(p*s-l*f)*R,e[3]=g*R,e[4]=(_*i-l*m)*R,e[5]=(l*c-p*i)*R,e[6]=x*R,e[7]=(s*m-h*i)*R,e[8]=(f*i-s*c)*R,this}transpose(){let e;const i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,s,l,c,f,p){const m=Math.cos(c),h=Math.sin(c);return this.set(s*m,s*h,-s*(m*f+h*p)+f+e,-l*h,l*m,-l*(-h*f+m*p)+p+i,0,0,1),this}scale(e,i){return kr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Hd.makeScale(e,i)),this}rotate(e){return kr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Hd.makeRotation(-e)),this}translate(e,i){return kr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Hd.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,s,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<9;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<9;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Fp.prototype.isMatrix3=!0;let pt=Fp;const Hd=new pt,W_=new pt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),q_=new pt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Xb(){const r={enabled:!0,workingColorSpace:lu,spaces:{},convert:function(l,c,f){return this.enabled===!1||c===f||!c||!f||(this.spaces[c].transfer===Gt&&(l.r=Da(l.r),l.g=Da(l.g),l.b=Da(l.b)),this.spaces[c].primaries!==this.spaces[f].primaries&&(l.applyMatrix3(this.spaces[c].toXYZ),l.applyMatrix3(this.spaces[f].fromXYZ)),this.spaces[f].transfer===Gt&&(l.r=Vr(l.r),l.g=Vr(l.g),l.b=Vr(l.b))),l},workingToColorSpace:function(l,c){return this.convert(l,this.workingColorSpace,c)},colorSpaceToWorking:function(l,c){return this.convert(l,c,this.workingColorSpace)},getPrimaries:function(l){return this.spaces[l].primaries},getTransfer:function(l){return l===ds?cu:this.spaces[l].transfer},getToneMappingMode:function(l){return this.spaces[l].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(l,c=this.workingColorSpace){return l.fromArray(this.spaces[c].luminanceCoefficients)},define:function(l){Object.assign(this.spaces,l)},_getMatrix:function(l,c,f){return l.copy(this.spaces[c].toXYZ).multiply(this.spaces[f].fromXYZ)},_getDrawingBufferColorSpace:function(l){return this.spaces[l].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(l=this.workingColorSpace){return this.spaces[l].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(l,c){return kr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),r.workingToColorSpace(l,c)},toWorkingColorSpace:function(l,c){return kr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),r.colorSpaceToWorking(l,c)}},e=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],s=[.3127,.329];return r.define({[lu]:{primaries:e,whitePoint:s,transfer:cu,toXYZ:W_,fromXYZ:q_,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:Yn},outputColorSpaceConfig:{drawingBufferColorSpace:Yn}},[Yn]:{primaries:e,whitePoint:s,transfer:Gt,toXYZ:W_,fromXYZ:q_,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:Yn}}}),r}const Dt=Xb();function Da(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function Vr(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}let Tr;class Wb{static getDataURL(e,i="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let s;if(e instanceof HTMLCanvasElement)s=e;else{Tr===void 0&&(Tr=fu("canvas")),Tr.width=e.width,Tr.height=e.height;const l=Tr.getContext("2d");e instanceof ImageData?l.putImageData(e,0,0):l.drawImage(e,0,0,e.width,e.height),s=Tr}return s.toDataURL(i)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const i=fu("canvas");i.width=e.width,i.height=e.height;const s=i.getContext("2d");s.drawImage(e,0,0,e.width,e.height);const l=s.getImageData(0,0,e.width,e.height),c=l.data;for(let f=0;f<c.length;f++)c[f]=Da(c[f]/255)*255;return s.putImageData(l,0,0),i}else if(e.data){const i=e.data.slice(0);for(let s=0;s<i.length;s++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[s]=Math.floor(Da(i[s]/255)*255):i[s]=Da(i[s]);return{data:i,width:e.width,height:e.height}}else return ft("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let qb=0;class Np{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:qb++}),this.uuid=qr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const i=this.data;return typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement?e.set(i.videoWidth,i.videoHeight,0):typeof VideoFrame<"u"&&i instanceof VideoFrame?e.set(i.displayWidth,i.displayHeight,0):i!==null?e.set(i.width,i.height,i.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const s={uuid:this.uuid,url:""},l=this.data;if(l!==null){let c;if(Array.isArray(l)){c=[];for(let f=0,p=l.length;f<p;f++)l[f].isDataTexture?c.push(kd(l[f].image)):c.push(kd(l[f]))}else c=kd(l);s.url=c}return i||(e.images[this.uuid]=s),s}}function kd(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?Wb.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(ft("Texture: Unable to serialize Texture."),{})}let Yb=0;const Vd=new ae;class Kn extends qs{constructor(e=Kn.DEFAULT_IMAGE,i=Kn.DEFAULT_MAPPING,s=ki,l=ki,c=Un,f=zs,p=jn,m=Ni,h=Kn.DEFAULT_ANISOTROPY,_=ds){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Yb++}),this.uuid=qr(),this.name="",this.source=new Np(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=s,this.wrapT=l,this.magFilter=c,this.minFilter=f,this.anisotropy=h,this.format=p,this.internalFormat=null,this.type=m,this.offset=new st(0,0),this.repeat=new st(1,1),this.center=new st(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new pt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=_,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Vd).x}get height(){return this.source.getSize(Vd).y}get depth(){return this.source.getSize(Vd).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const i in e){const s=e[i];if(s===void 0){ft(`Texture.setValues(): parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){ft(`Texture.setValues(): property '${i}' does not exist.`);continue}l&&s&&l.isVector2&&s.isVector2||l&&s&&l.isVector3&&s.isVector3||l&&s&&l.isMatrix3&&s.isMatrix3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),i||(e.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==_x)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Nh:e.x=e.x-Math.floor(e.x);break;case ki:e.x=e.x<0?0:1;break;case Dh:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Nh:e.y=e.y-Math.floor(e.y);break;case ki:e.y=e.y<0?0:1;break;case Dh:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Kn.DEFAULT_IMAGE=null;Kn.DEFAULT_MAPPING=_x;Kn.DEFAULT_ANISOTROPY=1;const Bp=class Bp{constructor(e=0,i=0,s=0,l=1){this.x=e,this.y=i,this.z=s,this.w=l}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,s,l){return this.x=e,this.y=i,this.z=s,this.w=l,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,c=this.w,f=e.elements;return this.x=f[0]*i+f[4]*s+f[8]*l+f[12]*c,this.y=f[1]*i+f[5]*s+f[9]*l+f[13]*c,this.z=f[2]*i+f[6]*s+f[10]*l+f[14]*c,this.w=f[3]*i+f[7]*s+f[11]*l+f[15]*c,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,s,l,c;const m=e.elements,h=m[0],_=m[4],v=m[8],g=m[1],x=m[5],M=m[9],R=m[2],y=m[6],S=m[10];if(Math.abs(_-g)<.01&&Math.abs(v-R)<.01&&Math.abs(M-y)<.01){if(Math.abs(_+g)<.1&&Math.abs(v+R)<.1&&Math.abs(M+y)<.1&&Math.abs(h+x+S-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const D=(h+1)/2,w=(x+1)/2,P=(S+1)/2,N=(_+g)/4,I=(v+R)/4,E=(M+y)/4;return D>w&&D>P?D<.01?(s=0,l=.707106781,c=.707106781):(s=Math.sqrt(D),l=N/s,c=I/s):w>P?w<.01?(s=.707106781,l=0,c=.707106781):(l=Math.sqrt(w),s=N/l,c=E/l):P<.01?(s=.707106781,l=.707106781,c=0):(c=Math.sqrt(P),s=I/c,l=E/c),this.set(s,l,c,i),this}let O=Math.sqrt((y-M)*(y-M)+(v-R)*(v-R)+(g-_)*(g-_));return Math.abs(O)<.001&&(O=1),this.x=(y-M)/O,this.y=(v-R)/O,this.z=(g-_)/O,this.w=Math.acos((h+x+S-1)/2),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=Rt(this.x,e.x,i.x),this.y=Rt(this.y,e.y,i.y),this.z=Rt(this.z,e.z,i.z),this.w=Rt(this.w,e.w,i.w),this}clampScalar(e,i){return this.x=Rt(this.x,e,i),this.y=Rt(this.y,e,i),this.z=Rt(this.z,e,i),this.w=Rt(this.w,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(Rt(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this.w=e.w+(i.w-e.w)*s,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Bp.prototype.isVector4=!0;let on=Bp;class jb extends qs{constructor(e=1,i=1,s={}){super(),s=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Un,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},s),this.isRenderTarget=!0,this.width=e,this.height=i,this.depth=s.depth,this.scissor=new on(0,0,e,i),this.scissorTest=!1,this.viewport=new on(0,0,e,i),this.textures=[];const l={width:e,height:i,depth:s.depth},c=new Kn(l),f=s.count;for(let p=0;p<f;p++)this.textures[p]=c.clone(),this.textures[p].isRenderTargetTexture=!0,this.textures[p].renderTarget=this;this._setTextureOptions(s),this.depthBuffer=s.depthBuffer,this.stencilBuffer=s.stencilBuffer,this.resolveColorBuffer=s.resolveColorBuffer,this.resolveDepthBuffer=s.resolveDepthBuffer,this.resolveStencilBuffer=s.resolveStencilBuffer,this.storeMultisampledColorBuffer=s.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=s.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=s.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=s.depthTexture,this.samples=s.samples,this.multiview=s.multiview,this.useArrayDepthTexture=s.useArrayDepthTexture}_setTextureOptions(e={}){const i={minFilter:Un,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(i.mapping=e.mapping),e.wrapS!==void 0&&(i.wrapS=e.wrapS),e.wrapT!==void 0&&(i.wrapT=e.wrapT),e.wrapR!==void 0&&(i.wrapR=e.wrapR),e.magFilter!==void 0&&(i.magFilter=e.magFilter),e.minFilter!==void 0&&(i.minFilter=e.minFilter),e.format!==void 0&&(i.format=e.format),e.type!==void 0&&(i.type=e.type),e.anisotropy!==void 0&&(i.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(i.colorSpace=e.colorSpace),e.flipY!==void 0&&(i.flipY=e.flipY),e.generateMipmaps!==void 0&&(i.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(i.internalFormat=e.internalFormat);for(let s=0;s<this.textures.length;s++)this.textures[s].setValues(i)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,i,s=1){if(this.width!==e||this.height!==i||this.depth!==s){this.width=e,this.height=i,this.depth=s;for(let l=0,c=this.textures.length;l<c;l++)this.textures[l].image.width=e,this.textures[l].image.height=i,this.textures[l].image.depth=s,this.textures[l].isData3DTexture!==!0&&(this.textures[l].isArrayTexture=this.textures[l].image.depth>1);this.dispose()}this.viewport.set(0,0,e,i),this.scissor.set(0,0,e,i)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,s=e.textures.length;i<s;i++){this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const l=Object.assign({},e.textures[i].image);this.textures[i].source=new Np(l)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const i=e.depthTexture.clone();i.renderTarget=null,this.depthTexture=i}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class On extends jb{constructor(e=1,i=1,s={}){super(e,i,s),this.isWebGLRenderTarget=!0}}class Ax extends Kn{constructor(e=null,i=1,s=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=fn,this.minFilter=fn,this.wrapR=ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Kb extends Kn{constructor(e=null,i=1,s=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=fn,this.minFilter=fn,this.wrapR=ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const hu=class hu{constructor(e,i,s,l,c,f,p,m,h,_,v,g,x,M,R,y){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,s,l,c,f,p,m,h,_,v,g,x,M,R,y)}set(e,i,s,l,c,f,p,m,h,_,v,g,x,M,R,y){const S=this.elements;return S[0]=e,S[4]=i,S[8]=s,S[12]=l,S[1]=c,S[5]=f,S[9]=p,S[13]=m,S[2]=h,S[6]=_,S[10]=v,S[14]=g,S[3]=x,S[7]=M,S[11]=R,S[15]=y,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new hu().fromArray(this.elements)}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],i[9]=s[9],i[10]=s[10],i[11]=s[11],i[12]=s[12],i[13]=s[13],i[14]=s[14],i[15]=s[15],this}copyPosition(e){const i=this.elements,s=e.elements;return i[12]=s[12],i[13]=s[13],i[14]=s[14],this}setFromMatrix3(e){const i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,s){return this.determinantAffine()===0?(e.set(1,0,0),i.set(0,1,0),s.set(0,0,1),this):(e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this)}makeBasis(e,i,s){return this.set(e.x,i.x,s.x,0,e.y,i.y,s.y,0,e.z,i.z,s.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const i=this.elements,s=e.elements,l=1/Ar.setFromMatrixColumn(e,0).length(),c=1/Ar.setFromMatrixColumn(e,1).length(),f=1/Ar.setFromMatrixColumn(e,2).length();return i[0]=s[0]*l,i[1]=s[1]*l,i[2]=s[2]*l,i[3]=0,i[4]=s[4]*c,i[5]=s[5]*c,i[6]=s[6]*c,i[7]=0,i[8]=s[8]*f,i[9]=s[9]*f,i[10]=s[10]*f,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){const i=this.elements,s=e.x,l=e.y,c=e.z,f=Math.cos(s),p=Math.sin(s),m=Math.cos(l),h=Math.sin(l),_=Math.cos(c),v=Math.sin(c);if(e.order==="XYZ"){const g=f*_,x=f*v,M=p*_,R=p*v;i[0]=m*_,i[4]=-m*v,i[8]=h,i[1]=x+M*h,i[5]=g-R*h,i[9]=-p*m,i[2]=R-g*h,i[6]=M+x*h,i[10]=f*m}else if(e.order==="YXZ"){const g=m*_,x=m*v,M=h*_,R=h*v;i[0]=g+R*p,i[4]=M*p-x,i[8]=f*h,i[1]=f*v,i[5]=f*_,i[9]=-p,i[2]=x*p-M,i[6]=R+g*p,i[10]=f*m}else if(e.order==="ZXY"){const g=m*_,x=m*v,M=h*_,R=h*v;i[0]=g-R*p,i[4]=-f*v,i[8]=M+x*p,i[1]=x+M*p,i[5]=f*_,i[9]=R-g*p,i[2]=-f*h,i[6]=p,i[10]=f*m}else if(e.order==="ZYX"){const g=f*_,x=f*v,M=p*_,R=p*v;i[0]=m*_,i[4]=M*h-x,i[8]=g*h+R,i[1]=m*v,i[5]=R*h+g,i[9]=x*h-M,i[2]=-h,i[6]=p*m,i[10]=f*m}else if(e.order==="YZX"){const g=f*m,x=f*h,M=p*m,R=p*h;i[0]=m*_,i[4]=R-g*v,i[8]=M*v+x,i[1]=v,i[5]=f*_,i[9]=-p*_,i[2]=-h*_,i[6]=x*v+M,i[10]=g-R*v}else if(e.order==="XZY"){const g=f*m,x=f*h,M=p*m,R=p*h;i[0]=m*_,i[4]=-v,i[8]=h*_,i[1]=g*v+R,i[5]=f*_,i[9]=x*v-M,i[2]=M*v-x,i[6]=p*_,i[10]=R*v+g}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Zb,e,Qb)}lookAt(e,i,s){const l=this.elements;return mi.subVectors(e,i),mi.lengthSq()===0&&(mi.z=1),mi.normalize(),rs.crossVectors(s,mi),rs.lengthSq()===0&&(Math.abs(s.z)===1?mi.x+=1e-4:mi.z+=1e-4,mi.normalize(),rs.crossVectors(s,mi)),rs.normalize(),Ec.crossVectors(mi,rs),l[0]=rs.x,l[4]=Ec.x,l[8]=mi.x,l[1]=rs.y,l[5]=Ec.y,l[9]=mi.y,l[2]=rs.z,l[6]=Ec.z,l[10]=mi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,c=this.elements,f=s[0],p=s[4],m=s[8],h=s[12],_=s[1],v=s[5],g=s[9],x=s[13],M=s[2],R=s[6],y=s[10],S=s[14],O=s[3],D=s[7],w=s[11],P=s[15],N=l[0],I=l[4],E=l[8],F=l[12],G=l[1],X=l[5],Q=l[9],se=l[13],k=l[2],W=l[6],B=l[10],H=l[14],le=l[3],te=l[7],ie=l[11],U=l[15];return c[0]=f*N+p*G+m*k+h*le,c[4]=f*I+p*X+m*W+h*te,c[8]=f*E+p*Q+m*B+h*ie,c[12]=f*F+p*se+m*H+h*U,c[1]=_*N+v*G+g*k+x*le,c[5]=_*I+v*X+g*W+x*te,c[9]=_*E+v*Q+g*B+x*ie,c[13]=_*F+v*se+g*H+x*U,c[2]=M*N+R*G+y*k+S*le,c[6]=M*I+R*X+y*W+S*te,c[10]=M*E+R*Q+y*B+S*ie,c[14]=M*F+R*se+y*H+S*U,c[3]=O*N+D*G+w*k+P*le,c[7]=O*I+D*X+w*W+P*te,c[11]=O*E+D*Q+w*B+P*ie,c[15]=O*F+D*se+w*H+P*U,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[4],l=e[8],c=e[12],f=e[1],p=e[5],m=e[9],h=e[13],_=e[2],v=e[6],g=e[10],x=e[14],M=e[3],R=e[7],y=e[11],S=e[15],O=m*x-h*g,D=p*x-h*v,w=p*g-m*v,P=f*x-h*_,N=f*g-m*_,I=f*v-p*_;return i*(R*O-y*D+S*w)-s*(M*O-y*P+S*N)+l*(M*D-R*P+S*I)-c*(M*w-R*N+y*I)}determinantAffine(){const e=this.elements,i=e[0],s=e[4],l=e[8],c=e[1],f=e[5],p=e[9],m=e[2],h=e[6],_=e[10];return i*(f*_-p*h)-s*(c*_-p*m)+l*(c*h-f*m)}transpose(){const e=this.elements;let i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,s){const l=this.elements;return e.isVector3?(l[12]=e.x,l[13]=e.y,l[14]=e.z):(l[12]=e,l[13]=i,l[14]=s),this}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],f=e[4],p=e[5],m=e[6],h=e[7],_=e[8],v=e[9],g=e[10],x=e[11],M=e[12],R=e[13],y=e[14],S=e[15],O=i*p-s*f,D=i*m-l*f,w=i*h-c*f,P=s*m-l*p,N=s*h-c*p,I=l*h-c*m,E=_*R-v*M,F=_*y-g*M,G=_*S-x*M,X=v*y-g*R,Q=v*S-x*R,se=g*S-x*y,k=O*se-D*Q+w*X+P*G-N*F+I*E;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const W=1/k;return e[0]=(p*se-m*Q+h*X)*W,e[1]=(l*Q-s*se-c*X)*W,e[2]=(R*I-y*N+S*P)*W,e[3]=(g*N-v*I-x*P)*W,e[4]=(m*G-f*se-h*F)*W,e[5]=(i*se-l*G+c*F)*W,e[6]=(y*w-M*I-S*D)*W,e[7]=(_*I-g*w+x*D)*W,e[8]=(f*Q-p*G+h*E)*W,e[9]=(s*G-i*Q-c*E)*W,e[10]=(M*N-R*w+S*O)*W,e[11]=(v*w-_*N-x*O)*W,e[12]=(p*F-f*X-m*E)*W,e[13]=(i*X-s*F+l*E)*W,e[14]=(R*D-M*P-y*O)*W,e[15]=(_*P-v*D+g*O)*W,this}scale(e){const i=this.elements,s=e.x,l=e.y,c=e.z;return i[0]*=s,i[4]*=l,i[8]*=c,i[1]*=s,i[5]*=l,i[9]*=c,i[2]*=s,i[6]*=l,i[10]*=c,i[3]*=s,i[7]*=l,i[11]*=c,this}getMaxScaleOnAxis(){const e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],s=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],l=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,s,l))}makeTranslation(e,i,s){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,s,0,0,0,1),this}makeRotationX(e){const i=Math.cos(e),s=Math.sin(e);return this.set(1,0,0,0,0,i,-s,0,0,s,i,0,0,0,0,1),this}makeRotationY(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,0,s,0,0,1,0,0,-s,0,i,0,0,0,0,1),this}makeRotationZ(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,0,s,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){const s=Math.cos(i),l=Math.sin(i),c=1-s,f=e.x,p=e.y,m=e.z,h=c*f,_=c*p;return this.set(h*f+s,h*p-l*m,h*m+l*p,0,h*p+l*m,_*p+s,_*m-l*f,0,h*m-l*p,_*m+l*f,c*m*m+s,0,0,0,0,1),this}makeScale(e,i,s){return this.set(e,0,0,0,0,i,0,0,0,0,s,0,0,0,0,1),this}makeShear(e,i,s,l,c,f){return this.set(1,s,c,0,e,1,f,0,i,l,1,0,0,0,0,1),this}compose(e,i,s){const l=this.elements,c=i._x,f=i._y,p=i._z,m=i._w,h=c+c,_=f+f,v=p+p,g=c*h,x=c*_,M=c*v,R=f*_,y=f*v,S=p*v,O=m*h,D=m*_,w=m*v,P=s.x,N=s.y,I=s.z;return l[0]=(1-(R+S))*P,l[1]=(x+w)*P,l[2]=(M-D)*P,l[3]=0,l[4]=(x-w)*N,l[5]=(1-(g+S))*N,l[6]=(y+O)*N,l[7]=0,l[8]=(M+D)*I,l[9]=(y-O)*I,l[10]=(1-(g+R))*I,l[11]=0,l[12]=e.x,l[13]=e.y,l[14]=e.z,l[15]=1,this}decompose(e,i,s){const l=this.elements;e.x=l[12],e.y=l[13],e.z=l[14];const c=this.determinantAffine();if(c===0)return s.set(1,1,1),i.identity(),this;let f=Ar.set(l[0],l[1],l[2]).length();const p=Ar.set(l[4],l[5],l[6]).length(),m=Ar.set(l[8],l[9],l[10]).length();c<0&&(f=-f),Pi.copy(this);const h=1/f,_=1/p,v=1/m;return Pi.elements[0]*=h,Pi.elements[1]*=h,Pi.elements[2]*=h,Pi.elements[4]*=_,Pi.elements[5]*=_,Pi.elements[6]*=_,Pi.elements[8]*=v,Pi.elements[9]*=v,Pi.elements[10]*=v,i.setFromRotationMatrix(Pi),s.x=f,s.y=p,s.z=m,this}makePerspective(e,i,s,l,c,f,p=na,m=!1){const h=this.elements,_=2*c/(i-e),v=2*c/(s-l),g=(i+e)/(i-e),x=(s+l)/(s-l);let M,R;if(m)M=c/(f-c),R=f*c/(f-c);else if(p===na)M=-(f+c)/(f-c),R=-2*f*c/(f-c);else if(p===uu)M=-f/(f-c),R=-f*c/(f-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+p);return h[0]=_,h[4]=0,h[8]=g,h[12]=0,h[1]=0,h[5]=v,h[9]=x,h[13]=0,h[2]=0,h[6]=0,h[10]=M,h[14]=R,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,i,s,l,c,f,p=na,m=!1){const h=this.elements,_=2/(i-e),v=2/(s-l),g=-(i+e)/(i-e),x=-(s+l)/(s-l);let M,R;if(m)M=1/(f-c),R=f/(f-c);else if(p===na)M=-2/(f-c),R=-(f+c)/(f-c);else if(p===uu)M=-1/(f-c),R=-c/(f-c);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+p);return h[0]=_,h[4]=0,h[8]=0,h[12]=g,h[1]=0,h[5]=v,h[9]=0,h[13]=x,h[2]=0,h[6]=0,h[10]=M,h[14]=R,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<16;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<16;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e[i+9]=s[9],e[i+10]=s[10],e[i+11]=s[11],e[i+12]=s[12],e[i+13]=s[13],e[i+14]=s[14],e[i+15]=s[15],e}};hu.prototype.isMatrix4=!0;let ln=hu;const Ar=new ae,Pi=new ln,Zb=new ae(0,0,0),Qb=new ae(1,1,1),rs=new ae,Ec=new ae,mi=new ae,Y_=new ln,j_=new Yr;class Ws{constructor(e=0,i=0,s=0,l=Ws.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=s,this._order=l}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,s,l=this._order){return this._x=e,this._y=i,this._z=s,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,s=!0){const l=e.elements,c=l[0],f=l[4],p=l[8],m=l[1],h=l[5],_=l[9],v=l[2],g=l[6],x=l[10];switch(i){case"XYZ":this._y=Math.asin(Rt(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(-_,x),this._z=Math.atan2(-f,c)):(this._x=Math.atan2(g,h),this._z=0);break;case"YXZ":this._x=Math.asin(-Rt(_,-1,1)),Math.abs(_)<.9999999?(this._y=Math.atan2(p,x),this._z=Math.atan2(m,h)):(this._y=Math.atan2(-v,c),this._z=0);break;case"ZXY":this._x=Math.asin(Rt(g,-1,1)),Math.abs(g)<.9999999?(this._y=Math.atan2(-v,x),this._z=Math.atan2(-f,h)):(this._y=0,this._z=Math.atan2(m,c));break;case"ZYX":this._y=Math.asin(-Rt(v,-1,1)),Math.abs(v)<.9999999?(this._x=Math.atan2(g,x),this._z=Math.atan2(m,c)):(this._x=0,this._z=Math.atan2(-f,h));break;case"YZX":this._z=Math.asin(Rt(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(-_,h),this._y=Math.atan2(-v,c)):(this._x=0,this._y=Math.atan2(p,x));break;case"XZY":this._z=Math.asin(-Rt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(g,h),this._y=Math.atan2(p,c)):(this._x=Math.atan2(-_,x),this._y=0);break;default:ft("Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,s===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,s){return Y_.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Y_,i,s)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return j_.setFromEuler(this),this.setFromQuaternion(j_,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Ws.DEFAULT_ORDER="XYZ";class Rx{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Jb=0;const K_=new ae,Rr=new Yr,Ea=new ln,Tc=new ae,Wo=new ae,$b=new ae,eE=new Yr,Z_=new ae(1,0,0),Q_=new ae(0,1,0),J_=new ae(0,0,1),$_={type:"added"},tE={type:"removed"},wr={type:"childadded",child:null},Gd={type:"childremoved",child:null};class si extends qs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Jb++}),this.uuid=qr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=si.DEFAULT_UP.clone();const e=new ae,i=new Ws,s=new Yr,l=new ae(1,1,1);function c(){s.setFromEuler(i,!1)}function f(){i.setFromQuaternion(s,void 0,!1)}i._onChange(c),s._onChange(f),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new ln},normalMatrix:{value:new pt}}),this.matrix=new ln,this.matrixWorld=new ln,this.matrixAutoUpdate=si.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=si.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Rx,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return Rr.setFromAxisAngle(e,i),this.quaternion.multiply(Rr),this}rotateOnWorldAxis(e,i){return Rr.setFromAxisAngle(e,i),this.quaternion.premultiply(Rr),this}rotateX(e){return this.rotateOnAxis(Z_,e)}rotateY(e){return this.rotateOnAxis(Q_,e)}rotateZ(e){return this.rotateOnAxis(J_,e)}translateOnAxis(e,i){return K_.copy(e).applyQuaternion(this.quaternion),this.position.add(K_.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(Z_,e)}translateY(e){return this.translateOnAxis(Q_,e)}translateZ(e){return this.translateOnAxis(J_,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ea.copy(this.matrixWorld).invert())}lookAt(e,i,s){e.isVector3?Tc.copy(e):Tc.set(e,i,s);const l=this.parent;this.updateWorldMatrix(!0,!1),Wo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ea.lookAt(Wo,Tc,this.up):Ea.lookAt(Tc,Wo,this.up),this.quaternion.setFromRotationMatrix(Ea),l&&(Ea.extractRotation(l.matrixWorld),Rr.setFromRotationMatrix(Ea),this.quaternion.premultiply(Rr.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(zt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent($_),wr.child=e,this.dispatchEvent(wr),wr.child=null):zt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}const i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(tE),Gd.child=e,this.dispatchEvent(Gd),Gd.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ea.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ea.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ea),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent($_),wr.child=e,this.dispatchEvent(wr),wr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let s=0,l=this.children.length;s<l;s++){const f=this.children[s].getObjectByProperty(e,i);if(f!==void 0)return f}}getObjectsByProperty(e,i,s=[]){this[e]===i&&s.push(this);const l=this.children;for(let c=0,f=l.length;c<f;c++)l[c].getObjectsByProperty(e,i,s);return s}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wo,e,$b),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wo,eE,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverseVisible(e)}traverseAncestors(e){const i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const i=e.x,s=e.y,l=e.z,c=this.matrix.elements;c[12]+=i-c[0]*i-c[4]*s-c[8]*l,c[13]+=s-c[1]*i-c[5]*s-c[9]*l,c[14]+=l-c[2]*i-c[6]*s-c[10]*l}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].updateMatrixWorld(e)}updateWorldMatrix(e,i,s=!1){const l=this.parent;if(e===!0&&l!==null&&l.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||s)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,s=!0),i===!0){const c=this.children;for(let f=0,p=c.length;f<p;f++)c[f].updateWorldMatrix(!1,!0,s)}}toJSON(e){const i=e===void 0||typeof e=="string",s={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,l.name=this.name,l.castShadow=this.castShadow,l.receiveShadow=this.receiveShadow,l.visible=this.visible,l.frustumCulled=this.frustumCulled,l.renderOrder=this.renderOrder,l.static=this.static,l.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.pivot!==null&&(l.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(l.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(l.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(l.type="BatchedMesh",l.perObjectFrustumCulled=this.perObjectFrustumCulled,l.sortObjects=this.sortObjects,l.drawRanges=this._drawRanges,l.reservedRanges=this._reservedRanges,l.geometryInfo=this._geometryInfo.map(p=>({...p,boundingBox:p.boundingBox?p.boundingBox.toJSON():void 0,boundingSphere:p.boundingSphere?p.boundingSphere.toJSON():void 0})),l.instanceInfo=this._instanceInfo.map(p=>({...p})),l.availableInstanceIds=this._availableInstanceIds.slice(),l.availableGeometryIds=this._availableGeometryIds.slice(),l.nextIndexStart=this._nextIndexStart,l.nextVertexStart=this._nextVertexStart,l.geometryCount=this._geometryCount,l.maxInstanceCount=this._maxInstanceCount,l.maxVertexCount=this._maxVertexCount,l.maxIndexCount=this._maxIndexCount,l.geometryInitialized=this._geometryInitialized,l.matricesTexture=this._matricesTexture.toJSON(e),l.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(l.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(l.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(l.boundingBox=this.boundingBox.toJSON()));function c(p,m){return p[m.uuid]===void 0&&(p[m.uuid]=m.toJSON(e)),m.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=c(e.geometries,this.geometry);const p=this.geometry.parameters;if(p!==void 0&&p.shapes!==void 0){const m=p.shapes;if(Array.isArray(m))for(let h=0,_=m.length;h<_;h++){const v=m[h];c(e.shapes,v)}else c(e.shapes,m)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(e.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const p=[];for(let m=0,h=this.material.length;m<h;m++)p.push(c(e.materials,this.material[m]));l.material=p}else l.material=c(e.materials,this.material);if(this.children.length>0){l.children=[];for(let p=0;p<this.children.length;p++)l.children.push(this.children[p].toJSON(e).object)}if(this.animations.length>0){l.animations=[];for(let p=0;p<this.animations.length;p++){const m=this.animations[p];l.animations.push(c(e.animations,m))}}if(i){const p=f(e.geometries),m=f(e.materials),h=f(e.textures),_=f(e.images),v=f(e.shapes),g=f(e.skeletons),x=f(e.animations),M=f(e.nodes);p.length>0&&(s.geometries=p),m.length>0&&(s.materials=m),h.length>0&&(s.textures=h),_.length>0&&(s.images=_),v.length>0&&(s.shapes=v),g.length>0&&(s.skeletons=g),x.length>0&&(s.animations=x),M.length>0&&(s.nodes=M)}return s.object=l,s;function f(p){const m=[];for(const h in p){const _=p[h];delete _.metadata,m.push(_)}return m}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let s=0;s<e.children.length;s++){const l=e.children[s];this.add(l.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}si.DEFAULT_UP=new ae(0,1,0);si.DEFAULT_MATRIX_AUTO_UPDATE=!0;si.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Jo extends si{constructor(){super(),this.isGroup=!0,this.type="Group"}}const nE={type:"move"};class Xd{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Jo,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Jo,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new ae,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new ae),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Jo,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new ae,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new ae,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const i=this._hand;if(i)for(const s of e.hand.values())this._getHandJoint(i,s)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,i,s){let l=null,c=null,f=null;const p=this._targetRay,m=this._grip,h=this._hand;if(e&&i.session.visibilityState!=="visible-blurred"){if(h&&e.hand){f=!0;for(const R of e.hand.values()){const y=i.getJointPose(R,s),S=this._getHandJoint(h,R);y!==null&&(S.matrix.fromArray(y.transform.matrix),S.matrix.decompose(S.position,S.rotation,S.scale),S.matrixWorldNeedsUpdate=!0,S.jointRadius=y.radius),S.visible=y!==null}const _=h.joints["index-finger-tip"],v=h.joints["thumb-tip"],g=_.position.distanceTo(v.position),x=.02,M=.005;h.inputState.pinching&&g>x+M?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!h.inputState.pinching&&g<=x-M&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else m!==null&&e.gripSpace&&(c=i.getPose(e.gripSpace,s),c!==null&&(m.matrix.fromArray(c.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,c.linearVelocity?(m.hasLinearVelocity=!0,m.linearVelocity.copy(c.linearVelocity)):m.hasLinearVelocity=!1,c.angularVelocity?(m.hasAngularVelocity=!0,m.angularVelocity.copy(c.angularVelocity)):m.hasAngularVelocity=!1,m.eventsEnabled&&m.dispatchEvent({type:"gripUpdated",data:e,target:this})));p!==null&&(l=i.getPose(e.targetRaySpace,s),l===null&&c!==null&&(l=c),l!==null&&(p.matrix.fromArray(l.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,l.linearVelocity?(p.hasLinearVelocity=!0,p.linearVelocity.copy(l.linearVelocity)):p.hasLinearVelocity=!1,l.angularVelocity?(p.hasAngularVelocity=!0,p.angularVelocity.copy(l.angularVelocity)):p.hasAngularVelocity=!1,this.dispatchEvent(nE)))}return p!==null&&(p.visible=l!==null),m!==null&&(m.visible=c!==null),h!==null&&(h.visible=f!==null),this}_getHandJoint(e,i){if(e.joints[i.jointName]===void 0){const s=new Jo;s.matrixAutoUpdate=!1,s.visible=!1,e.joints[i.jointName]=s,e.add(s)}return e.joints[i.jointName]}}const wx={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},os={h:0,s:0,l:0},Ac={h:0,s:0,l:0};function Wd(r,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?r+(e-r)*6*i:i<1/2?e:i<2/3?r+(e-r)*6*(2/3-i):r}class Lt{constructor(e,i,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,s)}set(e,i,s){if(i===void 0&&s===void 0){const l=e;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(e,i,s);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=Yn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Dt.colorSpaceToWorking(this,i),this}setRGB(e,i,s,l=Dt.workingColorSpace){return this.r=e,this.g=i,this.b=s,Dt.colorSpaceToWorking(this,l),this}setHSL(e,i,s,l=Dt.workingColorSpace){if(e=Cp(e,1),i=Rt(i,0,1),s=Rt(s,0,1),i===0)this.r=this.g=this.b=s;else{const c=s<=.5?s*(1+i):s+i-s*i,f=2*s-c;this.r=Wd(f,c,e+1/3),this.g=Wd(f,c,e),this.b=Wd(f,c,e-1/3)}return Dt.colorSpaceToWorking(this,l),this}setStyle(e,i=Yn){function s(c){c!==void 0&&parseFloat(c)<1&&ft("Color: Alpha component of "+e+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(e)){let c;const f=l[1],p=l[2];switch(f){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(p))return s(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(p))return s(c[4]),this.setRGB(Math.min(100,parseInt(c[1],10))/100,Math.min(100,parseInt(c[2],10))/100,Math.min(100,parseInt(c[3],10))/100,i);break;case"hsl":case"hsla":if(c=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(p))return s(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:ft("Color: Unknown color model "+e)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(e)){const c=l[1],f=c.length;if(f===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(f===6)return this.setHex(parseInt(c,16),i);ft("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=Yn){const s=wx[e.toLowerCase()];return s!==void 0?this.setHex(s,i):ft("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Da(e.r),this.g=Da(e.g),this.b=Da(e.b),this}copyLinearToSRGB(e){return this.r=Vr(e.r),this.g=Vr(e.g),this.b=Vr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Yn){return Dt.workingToColorSpace(Bn.copy(this),e),Math.round(Rt(Bn.r*255,0,255))*65536+Math.round(Rt(Bn.g*255,0,255))*256+Math.round(Rt(Bn.b*255,0,255))}getHexString(e=Yn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=Dt.workingColorSpace){Dt.workingToColorSpace(Bn.copy(this),i);const s=Bn.r,l=Bn.g,c=Bn.b,f=Math.max(s,l,c),p=Math.min(s,l,c);let m,h;const _=(p+f)/2;if(p===f)m=0,h=0;else{const v=f-p;switch(h=_<=.5?v/(f+p):v/(2-f-p),f){case s:m=(l-c)/v+(l<c?6:0);break;case l:m=(c-s)/v+2;break;case c:m=(s-l)/v+4;break}m/=6}return e.h=m,e.s=h,e.l=_,e}getRGB(e,i=Dt.workingColorSpace){return Dt.workingToColorSpace(Bn.copy(this),i),e.r=Bn.r,e.g=Bn.g,e.b=Bn.b,e}getStyle(e=Yn){Dt.workingToColorSpace(Bn.copy(this),e);const i=Bn.r,s=Bn.g,l=Bn.b;return e!==Yn?`color(${e} ${i.toFixed(3)} ${s.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(s*255)},${Math.round(l*255)})`}offsetHSL(e,i,s){return this.getHSL(os),this.setHSL(os.h+e,os.s+i,os.l+s)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,s){return this.r=e.r+(i.r-e.r)*s,this.g=e.g+(i.g-e.g)*s,this.b=e.b+(i.b-e.b)*s,this}lerpHSL(e,i){this.getHSL(os),e.getHSL(Ac);const s=nl(os.h,Ac.h,i),l=nl(os.s,Ac.s,i),c=nl(os.l,Ac.l,i);return this.setHSL(s,l,c),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const i=this.r,s=this.g,l=this.b,c=e.elements;return this.r=c[0]*i+c[3]*s+c[6]*l,this.g=c[1]*i+c[4]*s+c[7]*l,this.b=c[2]*i+c[5]*s+c[8]*l,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Bn=new Lt;Lt.NAMES=wx;class iE extends si{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ws,this.environmentIntensity=1,this.environmentRotation=new Ws,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,i){return super.copy(e,i),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const i=super.toJSON(e);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),i.object.backgroundBlurriness=this.backgroundBlurriness,i.object.backgroundIntensity=this.backgroundIntensity,i.object.backgroundRotation=this.backgroundRotation.toArray(),i.object.environmentIntensity=this.environmentIntensity,i.object.environmentRotation=this.environmentRotation.toArray(),i}}const Ii=new ae,Ta=new ae,qd=new ae,Aa=new ae,Cr=new ae,Nr=new ae,ev=new ae,Yd=new ae,jd=new ae,Kd=new ae,Zd=new on,Qd=new on,Jd=new on;class Hi{constructor(e=new ae,i=new ae,s=new ae){this.a=e,this.b=i,this.c=s}static getNormal(e,i,s,l){l.subVectors(s,i),Ii.subVectors(e,i),l.cross(Ii);const c=l.lengthSq();return c>0?l.multiplyScalar(1/Math.sqrt(c)):l.set(0,0,0)}static getBarycoord(e,i,s,l,c){Ii.subVectors(l,i),Ta.subVectors(s,i),qd.subVectors(e,i);const f=Ii.dot(Ii),p=Ii.dot(Ta),m=Ii.dot(qd),h=Ta.dot(Ta),_=Ta.dot(qd),v=f*h-p*p;if(v===0)return c.set(0,0,0),null;const g=1/v,x=(h*m-p*_)*g,M=(f*_-p*m)*g;return c.set(1-x-M,M,x)}static containsPoint(e,i,s,l){return this.getBarycoord(e,i,s,l,Aa)===null?!1:Aa.x>=0&&Aa.y>=0&&Aa.x+Aa.y<=1}static getInterpolation(e,i,s,l,c,f,p,m){return this.getBarycoord(e,i,s,l,Aa)===null?(m.x=0,m.y=0,"z"in m&&(m.z=0),"w"in m&&(m.w=0),null):(m.setScalar(0),m.addScaledVector(c,Aa.x),m.addScaledVector(f,Aa.y),m.addScaledVector(p,Aa.z),m)}static getInterpolatedAttribute(e,i,s,l,c,f){return Zd.setScalar(0),Qd.setScalar(0),Jd.setScalar(0),Zd.fromBufferAttribute(e,i),Qd.fromBufferAttribute(e,s),Jd.fromBufferAttribute(e,l),f.setScalar(0),f.addScaledVector(Zd,c.x),f.addScaledVector(Qd,c.y),f.addScaledVector(Jd,c.z),f}static isFrontFacing(e,i,s,l){return Ii.subVectors(s,i),Ta.subVectors(e,i),Ii.cross(Ta).dot(l)<0}set(e,i,s){return this.a.copy(e),this.b.copy(i),this.c.copy(s),this}setFromPointsAndIndices(e,i,s,l){return this.a.copy(e[i]),this.b.copy(e[s]),this.c.copy(e[l]),this}setFromAttributeAndIndices(e,i,s,l){return this.a.fromBufferAttribute(e,i),this.b.fromBufferAttribute(e,s),this.c.fromBufferAttribute(e,l),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ii.subVectors(this.c,this.b),Ta.subVectors(this.a,this.b),Ii.cross(Ta).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Hi.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,i){return Hi.getBarycoord(e,this.a,this.b,this.c,i)}getInterpolation(e,i,s,l,c){return Hi.getInterpolation(e,this.a,this.b,this.c,i,s,l,c)}containsPoint(e){return Hi.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Hi.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,i){const s=this.a,l=this.b,c=this.c;let f,p;Cr.subVectors(l,s),Nr.subVectors(c,s),Yd.subVectors(e,s);const m=Cr.dot(Yd),h=Nr.dot(Yd);if(m<=0&&h<=0)return i.copy(s);jd.subVectors(e,l);const _=Cr.dot(jd),v=Nr.dot(jd);if(_>=0&&v<=_)return i.copy(l);const g=m*v-_*h;if(g<=0&&m>=0&&_<=0)return f=m/(m-_),i.copy(s).addScaledVector(Cr,f);Kd.subVectors(e,c);const x=Cr.dot(Kd),M=Nr.dot(Kd);if(M>=0&&x<=M)return i.copy(c);const R=x*h-m*M;if(R<=0&&h>=0&&M<=0)return p=h/(h-M),i.copy(s).addScaledVector(Nr,p);const y=_*M-x*v;if(y<=0&&v-_>=0&&x-M>=0)return ev.subVectors(c,l),p=(v-_)/(v-_+(x-M)),i.copy(l).addScaledVector(ev,p);const S=1/(y+R+g);return f=R*S,p=g*S,i.copy(s).addScaledVector(Cr,f).addScaledVector(Nr,p)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class jr{constructor(e=new ae(1/0,1/0,1/0),i=new ae(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=i}set(e,i){return this.min.copy(e),this.max.copy(i),this}setFromArray(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i+=3)this.expandByPoint(Fi.fromArray(e,i));return this}setFromBufferAttribute(e){this.makeEmpty();for(let i=0,s=e.count;i<s;i++)this.expandByPoint(Fi.fromBufferAttribute(e,i));return this}setFromPoints(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i++)this.expandByPoint(e[i]);return this}setFromCenterAndSize(e,i){const s=Fi.copy(i).multiplyScalar(.5);return this.min.copy(e).sub(s),this.max.copy(e).add(s),this}setFromObject(e,i=!1){return this.makeEmpty(),this.expandByObject(e,i)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,i=!1){e.updateWorldMatrix(!1,!1);const s=e.geometry;if(s!==void 0){const c=s.getAttribute("position");if(i===!0&&c!==void 0&&e.isInstancedMesh!==!0)for(let f=0,p=c.count;f<p;f++)e.isMesh===!0?e.getVertexPosition(f,Fi):Fi.fromBufferAttribute(c,f),Fi.applyMatrix4(e.matrixWorld),this.expandByPoint(Fi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Rc.copy(e.boundingBox)):(s.boundingBox===null&&s.computeBoundingBox(),Rc.copy(s.boundingBox)),Rc.applyMatrix4(e.matrixWorld),this.union(Rc)}const l=e.children;for(let c=0,f=l.length;c<f;c++)this.expandByObject(l[c],i);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,i){return i.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Fi),Fi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let i,s;return e.normal.x>0?(i=e.normal.x*this.min.x,s=e.normal.x*this.max.x):(i=e.normal.x*this.max.x,s=e.normal.x*this.min.x),e.normal.y>0?(i+=e.normal.y*this.min.y,s+=e.normal.y*this.max.y):(i+=e.normal.y*this.max.y,s+=e.normal.y*this.min.y),e.normal.z>0?(i+=e.normal.z*this.min.z,s+=e.normal.z*this.max.z):(i+=e.normal.z*this.max.z,s+=e.normal.z*this.min.z),i<=-e.constant&&s>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(qo),wc.subVectors(this.max,qo),Dr.subVectors(e.a,qo),Lr.subVectors(e.b,qo),Ur.subVectors(e.c,qo),ls.subVectors(Lr,Dr),cs.subVectors(Ur,Lr),Ls.subVectors(Dr,Ur);let i=[0,-ls.z,ls.y,0,-cs.z,cs.y,0,-Ls.z,Ls.y,ls.z,0,-ls.x,cs.z,0,-cs.x,Ls.z,0,-Ls.x,-ls.y,ls.x,0,-cs.y,cs.x,0,-Ls.y,Ls.x,0];return!$d(i,Dr,Lr,Ur,wc)||(i=[1,0,0,0,1,0,0,0,1],!$d(i,Dr,Lr,Ur,wc))?!1:(Cc.crossVectors(ls,cs),i=[Cc.x,Cc.y,Cc.z],$d(i,Dr,Lr,Ur,wc))}clampPoint(e,i){return i.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Fi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Fi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ra[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ra[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ra[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ra[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ra[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ra[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ra[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ra[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ra),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Ra=[new ae,new ae,new ae,new ae,new ae,new ae,new ae,new ae],Fi=new ae,Rc=new jr,Dr=new ae,Lr=new ae,Ur=new ae,ls=new ae,cs=new ae,Ls=new ae,qo=new ae,wc=new ae,Cc=new ae,Us=new ae;function $d(r,e,i,s,l){for(let c=0,f=r.length-3;c<=f;c+=3){Us.fromArray(r,c);const p=l.x*Math.abs(Us.x)+l.y*Math.abs(Us.y)+l.z*Math.abs(Us.z),m=e.dot(Us),h=i.dot(Us),_=s.dot(Us);if(Math.max(-Math.max(m,h,_),Math.min(m,h,_))>p)return!1}return!0}const Na=aE();function aE(){const r=new ArrayBuffer(4),e=new Float32Array(r),i=new Uint32Array(r),s=new Uint32Array(512),l=new Uint32Array(512);for(let m=0;m<256;++m){const h=m-127;h<-27?(s[m]=0,s[m|256]=32768,l[m]=24,l[m|256]=24):h<-14?(s[m]=1024>>-h-14,s[m|256]=1024>>-h-14|32768,l[m]=-h-1,l[m|256]=-h-1):h<=15?(s[m]=h+15<<10,s[m|256]=h+15<<10|32768,l[m]=13,l[m|256]=13):h<128?(s[m]=31744,s[m|256]=64512,l[m]=24,l[m|256]=24):(s[m]=31744,s[m|256]=64512,l[m]=13,l[m|256]=13)}const c=new Uint32Array(2048),f=new Uint32Array(64),p=new Uint32Array(64);for(let m=1;m<1024;++m){let h=m<<13,_=0;for(;(h&8388608)===0;)h<<=1,_-=8388608;h&=-8388609,_+=947912704,c[m]=h|_}for(let m=1024;m<2048;++m)c[m]=939524096+(m-1024<<13);for(let m=1;m<31;++m)f[m]=m<<23;f[31]=1199570944,f[32]=2147483648;for(let m=33;m<63;++m)f[m]=2147483648+(m-32<<23);f[63]=3347054592;for(let m=1;m<64;++m)m!==32&&(p[m]=1024);return{floatView:e,uint32View:i,baseTable:s,shiftTable:l,mantissaTable:c,exponentTable:f,offsetTable:p}}function sE(r){Math.abs(r)>65504&&ft("DataUtils.toHalfFloat(): Value out of range."),r=Rt(r,-65504,65504),Na.floatView[0]=r;const e=Na.uint32View[0],i=e>>23&511;return Na.baseTable[i]+((e&8388607)>>Na.shiftTable[i])}function rE(r){const e=r>>10;return Na.uint32View[0]=Na.mantissaTable[Na.offsetTable[e]+(r&1023)]+Na.exponentTable[e],Na.floatView[0]}class oE{static toHalfFloat(e){return sE(e)}static fromHalfFloat(e){return rE(e)}}const xn=new ae,Nc=new st;let lE=0;class Vi extends qs{constructor(e,i,s=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:lE++}),this.name="",this.array=e,this.itemSize=i,this.count=e!==void 0?e.length/i:0,this.normalized=s,this.usage=bb,this.updateRanges=[],this.gpuType=ii,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,i,s){e*=this.itemSize,s*=i.itemSize;for(let l=0,c=this.itemSize;l<c;l++)this.array[e+l]=i.array[s+l];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let i=0,s=this.count;i<s;i++)Nc.fromBufferAttribute(this,i),Nc.applyMatrix3(e),this.setXY(i,Nc.x,Nc.y);else if(this.itemSize===3)for(let i=0,s=this.count;i<s;i++)xn.fromBufferAttribute(this,i),xn.applyMatrix3(e),this.setXYZ(i,xn.x,xn.y,xn.z);return this}applyMatrix4(e){for(let i=0,s=this.count;i<s;i++)xn.fromBufferAttribute(this,i),xn.applyMatrix4(e),this.setXYZ(i,xn.x,xn.y,xn.z);return this}applyNormalMatrix(e){for(let i=0,s=this.count;i<s;i++)xn.fromBufferAttribute(this,i),xn.applyNormalMatrix(e),this.setXYZ(i,xn.x,xn.y,xn.z);return this}transformDirection(e){for(let i=0,s=this.count;i<s;i++)xn.fromBufferAttribute(this,i),xn.transformDirection(e),this.setXYZ(i,xn.x,xn.y,xn.z);return this}set(e,i=0){return this.array.set(e,i),this}getComponent(e,i){let s=this.array[e*this.itemSize+i];return this.normalized&&(s=zr(s,this.array)),s}setComponent(e,i,s){return this.normalized&&(s=Wn(s,this.array)),this.array[e*this.itemSize+i]=s,this}getX(e){let i=this.array[e*this.itemSize];return this.normalized&&(i=zr(i,this.array)),i}setX(e,i){return this.normalized&&(i=Wn(i,this.array)),this.array[e*this.itemSize]=i,this}getY(e){let i=this.array[e*this.itemSize+1];return this.normalized&&(i=zr(i,this.array)),i}setY(e,i){return this.normalized&&(i=Wn(i,this.array)),this.array[e*this.itemSize+1]=i,this}getZ(e){let i=this.array[e*this.itemSize+2];return this.normalized&&(i=zr(i,this.array)),i}setZ(e,i){return this.normalized&&(i=Wn(i,this.array)),this.array[e*this.itemSize+2]=i,this}getW(e){let i=this.array[e*this.itemSize+3];return this.normalized&&(i=zr(i,this.array)),i}setW(e,i){return this.normalized&&(i=Wn(i,this.array)),this.array[e*this.itemSize+3]=i,this}setXY(e,i,s){return e*=this.itemSize,this.normalized&&(i=Wn(i,this.array),s=Wn(s,this.array)),this.array[e+0]=i,this.array[e+1]=s,this}setXYZ(e,i,s,l){return e*=this.itemSize,this.normalized&&(i=Wn(i,this.array),s=Wn(s,this.array),l=Wn(l,this.array)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this}setXYZW(e,i,s,l,c){return e*=this.itemSize,this.normalized&&(i=Wn(i,this.array),s=Wn(s,this.array),l=Wn(l,this.array),c=Wn(c,this.array)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this.array[e+3]=c,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}}class Cx extends Vi{constructor(e,i,s){super(new Uint16Array(e),i,s)}}class cE extends Vi{constructor(e,i,s){super(new Int32Array(e),i,s)}}class Nx extends Vi{constructor(e,i,s){super(new Uint32Array(e),i,s)}}class Hn extends Vi{constructor(e,i,s){super(new Float32Array(e),i,s)}}const uE=new jr,Yo=new ae,eh=new ae;class _u{constructor(e=new ae,i=-1){this.isSphere=!0,this.center=e,this.radius=i}set(e,i){return this.center.copy(e),this.radius=i,this}setFromPoints(e,i){const s=this.center;i!==void 0?s.copy(i):uE.setFromPoints(e).getCenter(s);let l=0;for(let c=0,f=e.length;c<f;c++)l=Math.max(l,s.distanceToSquared(e[c]));return this.radius=Math.sqrt(l),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const i=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=i*i}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,i){const s=this.center.distanceToSquared(e);return i.copy(e),s>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Yo.subVectors(e,this.center);const i=Yo.lengthSq();if(i>this.radius*this.radius){const s=Math.sqrt(i),l=(s-this.radius)*.5;this.center.addScaledVector(Yo,l/s),this.radius+=l}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(eh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Yo.copy(e.center).add(eh)),this.expandByPoint(Yo.copy(e.center).sub(eh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let fE=0;const wi=new ln,th=new si,Or=new ae,gi=new jr,jo=new jr,An=new ae;class _i extends qs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fE++}),this.uuid=qr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Eb(e)?Nx:Cx)(e,1):this.index=e,this}setIndirect(e,i=0){return this.indirect=e,this.indirectOffset=i,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,i){return this.attributes[e]=i,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,i,s=0){this.groups.push({start:e,count:i,materialIndex:s})}clearGroups(){this.groups=[]}setDrawRange(e,i){this.drawRange.start=e,this.drawRange.count=i}applyMatrix4(e){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(e),i.needsUpdate=!0);const s=this.attributes.normal;if(s!==void 0){const c=new pt().getNormalMatrix(e);s.applyNormalMatrix(c),s.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(e),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return wi.makeRotationFromQuaternion(e),this.applyMatrix4(wi),this}rotateX(e){return wi.makeRotationX(e),this.applyMatrix4(wi),this}rotateY(e){return wi.makeRotationY(e),this.applyMatrix4(wi),this}rotateZ(e){return wi.makeRotationZ(e),this.applyMatrix4(wi),this}translate(e,i,s){return wi.makeTranslation(e,i,s),this.applyMatrix4(wi),this}scale(e,i,s){return wi.makeScale(e,i,s),this.applyMatrix4(wi),this}lookAt(e){return th.lookAt(e),th.updateMatrix(),this.applyMatrix4(th.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Or).negate(),this.translate(Or.x,Or.y,Or.z),this}setFromPoints(e){const i=this.getAttribute("position");if(i===void 0){const s=[];for(let l=0,c=e.length;l<c;l++){const f=e[l];s.push(f.x,f.y,f.z||0)}this.setAttribute("position",new Hn(s,3))}else{const s=Math.min(e.length,i.count);for(let l=0;l<s;l++){const c=e[l];i.setXYZ(l,c.x,c.y,c.z||0)}e.length>i.count&&ft("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),i.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new jr);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){zt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new ae(-1/0,-1/0,-1/0),new ae(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),i)for(let s=0,l=i.length;s<l;s++){const c=i[s];gi.setFromBufferAttribute(c),this.morphTargetsRelative?(An.addVectors(this.boundingBox.min,gi.min),this.boundingBox.expandByPoint(An),An.addVectors(this.boundingBox.max,gi.max),this.boundingBox.expandByPoint(An)):(this.boundingBox.expandByPoint(gi.min),this.boundingBox.expandByPoint(gi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&zt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _u);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){zt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new ae,1/0);return}if(e){const s=this.boundingSphere.center;if(gi.setFromBufferAttribute(e),i)for(let c=0,f=i.length;c<f;c++){const p=i[c];jo.setFromBufferAttribute(p),this.morphTargetsRelative?(An.addVectors(gi.min,jo.min),gi.expandByPoint(An),An.addVectors(gi.max,jo.max),gi.expandByPoint(An)):(gi.expandByPoint(jo.min),gi.expandByPoint(jo.max))}gi.getCenter(s);let l=0;for(let c=0,f=e.count;c<f;c++)An.fromBufferAttribute(e,c),l=Math.max(l,s.distanceToSquared(An));if(i)for(let c=0,f=i.length;c<f;c++){const p=i[c],m=this.morphTargetsRelative;for(let h=0,_=p.count;h<_;h++)An.fromBufferAttribute(p,h),m&&(Or.fromBufferAttribute(e,h),An.add(Or)),l=Math.max(l,s.distanceToSquared(An))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&zt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,i=this.attributes;if(e===null||i.position===void 0||i.normal===void 0||i.uv===void 0){zt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const s=i.position,l=i.normal,c=i.uv;let f=this.getAttribute("tangent");(f===void 0||f.count!==s.count)&&(f=new Vi(new Float32Array(4*s.count),4),this.setAttribute("tangent",f));const p=[],m=[];for(let E=0;E<s.count;E++)p[E]=new ae,m[E]=new ae;const h=new ae,_=new ae,v=new ae,g=new st,x=new st,M=new st,R=new ae,y=new ae;function S(E,F,G){h.fromBufferAttribute(s,E),_.fromBufferAttribute(s,F),v.fromBufferAttribute(s,G),g.fromBufferAttribute(c,E),x.fromBufferAttribute(c,F),M.fromBufferAttribute(c,G),_.sub(h),v.sub(h),x.sub(g),M.sub(g);const X=1/(x.x*M.y-M.x*x.y);isFinite(X)&&(R.copy(_).multiplyScalar(M.y).addScaledVector(v,-x.y).multiplyScalar(X),y.copy(v).multiplyScalar(x.x).addScaledVector(_,-M.x).multiplyScalar(X),p[E].add(R),p[F].add(R),p[G].add(R),m[E].add(y),m[F].add(y),m[G].add(y))}let O=this.groups;O.length===0&&(O=[{start:0,count:e.count}]);for(let E=0,F=O.length;E<F;++E){const G=O[E],X=G.start,Q=G.count;for(let se=X,k=X+Q;se<k;se+=3)S(e.getX(se+0),e.getX(se+1),e.getX(se+2))}const D=new ae,w=new ae,P=new ae,N=new ae;function I(E){P.fromBufferAttribute(l,E),N.copy(P);const F=p[E];D.copy(F),D.sub(P.multiplyScalar(P.dot(F))).normalize(),w.crossVectors(N,F);const X=w.dot(m[E])<0?-1:1;f.setXYZW(E,D.x,D.y,D.z,X)}for(let E=0,F=O.length;E<F;++E){const G=O[E],X=G.start,Q=G.count;for(let se=X,k=X+Q;se<k;se+=3)I(e.getX(se+0)),I(e.getX(se+1)),I(e.getX(se+2))}this._transformed=!0}computeVertexNormals(){const e=this.index,i=this.getAttribute("position");if(i!==void 0){let s=this.getAttribute("normal");if(s===void 0||s.count!==i.count)s=new Vi(new Float32Array(i.count*3),3),this.setAttribute("normal",s);else for(let g=0,x=s.count;g<x;g++)s.setXYZ(g,0,0,0);const l=new ae,c=new ae,f=new ae,p=new ae,m=new ae,h=new ae,_=new ae,v=new ae;if(e)for(let g=0,x=e.count;g<x;g+=3){const M=e.getX(g+0),R=e.getX(g+1),y=e.getX(g+2);l.fromBufferAttribute(i,M),c.fromBufferAttribute(i,R),f.fromBufferAttribute(i,y),_.subVectors(f,c),v.subVectors(l,c),_.cross(v),p.fromBufferAttribute(s,M),m.fromBufferAttribute(s,R),h.fromBufferAttribute(s,y),p.add(_),m.add(_),h.add(_),s.setXYZ(M,p.x,p.y,p.z),s.setXYZ(R,m.x,m.y,m.z),s.setXYZ(y,h.x,h.y,h.z)}else for(let g=0,x=i.count;g<x;g+=3)l.fromBufferAttribute(i,g+0),c.fromBufferAttribute(i,g+1),f.fromBufferAttribute(i,g+2),_.subVectors(f,c),v.subVectors(l,c),_.cross(v),s.setXYZ(g+0,_.x,_.y,_.z),s.setXYZ(g+1,_.x,_.y,_.z),s.setXYZ(g+2,_.x,_.y,_.z);this.normalizeNormals(),s.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let i=0,s=e.count;i<s;i++)An.fromBufferAttribute(e,i),An.normalize(),e.setXYZ(i,An.x,An.y,An.z)}toNonIndexed(){function e(p,m){const h=p.array,_=p.itemSize,v=p.normalized,g=new h.constructor(m.length*_);let x=0,M=0;for(let R=0,y=m.length;R<y;R++){p.isInterleavedBufferAttribute?x=m[R]*p.data.stride+p.offset:x=m[R]*_;for(let S=0;S<_;S++)g[M++]=h[x++]}return new Vi(g,_,v)}if(this.index===null)return ft("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new _i,s=this.index.array,l=this.attributes;for(const p in l){const m=l[p],h=e(m,s);i.setAttribute(p,h)}const c=this.morphAttributes;for(const p in c){const m=[],h=c[p];for(let _=0,v=h.length;_<v;_++){const g=h[_],x=e(g,s);m.push(x)}i.morphAttributes[p]=m}i.morphTargetsRelative=this.morphTargetsRelative;const f=this.groups;for(let p=0,m=f.length;p<m;p++){const h=f[p];i.addGroup(h.start,h.count,h.materialIndex)}return i}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const m=this.parameters;for(const h in m)m[h]!==void 0&&(e[h]=m[h]);return e}e.data={attributes:{}};const i=this.index;i!==null&&(e.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const s=this.attributes;for(const m in s){const h=s[m];e.data.attributes[m]=h.toJSON(e.data)}const l={};let c=!1;for(const m in this.morphAttributes){const h=this.morphAttributes[m],_=[];for(let v=0,g=h.length;v<g;v++){const x=h[v];_.push(x.toJSON(e.data))}_.length>0&&(l[m]=_,c=!0)}c&&(e.data.morphAttributes=l,e.data.morphTargetsRelative=this.morphTargetsRelative);const f=this.groups;f.length>0&&(e.data.groups=JSON.parse(JSON.stringify(f)));const p=this.boundingSphere;return p!==null&&(e.data.boundingSphere=p.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=e.name;const s=e.index;s!==null&&this.setIndex(s.clone());const l=e.attributes;for(const h in l){const _=l[h];this.setAttribute(h,_.clone(i))}const c=e.morphAttributes;for(const h in c){const _=[],v=c[h];for(let g=0,x=v.length;g<x;g++)_.push(v[g].clone(i));this.morphAttributes[h]=_}this.morphTargetsRelative=e.morphTargetsRelative;const f=e.groups;for(let h=0,_=f.length;h<_;h++){const v=f[h];this.addGroup(v.start,v.count,v.materialIndex)}const p=e.boundingBox;p!==null&&(this.boundingBox=p.clone());const m=e.boundingSphere;return m!==null&&(this.boundingSphere=m.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const nh=new ae,dE=new ae,hE=new pt;class $i{constructor(e=new ae(1,0,0),i=0){this.isPlane=!0,this.normal=e,this.constant=i}set(e,i){return this.normal.copy(e),this.constant=i,this}setComponents(e,i,s,l){return this.normal.set(e,i,s),this.constant=l,this}setFromNormalAndCoplanarPoint(e,i){return this.normal.copy(e),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(e,i,s){const l=nh.subVectors(s,i).cross(dE.subVectors(e,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,i){return i.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,i,s=!0){const l=e.delta(nh),c=this.normal.dot(l);if(c===0)return this.distanceToPoint(e.start)===0?i.copy(e.start):null;const f=-(e.start.dot(this.normal)+this.constant)/c;return s===!0&&(f<0||f>1)?null:i.copy(e.start).addScaledVector(l,f)}intersectsLine(e){const i=this.distanceToPoint(e.start),s=this.distanceToPoint(e.end);return i<0&&s>0||s<0&&i>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,i){const s=i||hE.getNormalMatrix(e),l=this.coplanarPoint(nh).applyMatrix4(e),c=this.normal.applyMatrix3(s).normalize();return this.constant=-l.dot(c),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let pE=0;class ul extends qs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:pE++}),this.uuid=qr(),this.name="",this.type="Material",this.blending=el,this.side=Vs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=px,this.blendDst=mx,this.blendEquation=Br,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Lt(0,0,0),this.blendAlpha=0,this.depthFunc=il,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=gb,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Bd,this.stencilZFail=Bd,this.stencilZPass=Bd,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const i in e){const s=e[i];if(s===void 0){ft(`Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){ft(`Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(s):l&&l.isVector2&&s&&s.isVector2||l&&l.isEuler&&s&&s.isEuler||l&&l.isVector3&&s&&s.isVector3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{}});const s={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};s.uuid=this.uuid,s.type=this.type,s.blending=this.blending,s.side=this.side,s.shadowSide=this.shadowSide,s.vertexColors=this.vertexColors,s.opacity=this.opacity,s.transparent=this.transparent,s.blendSrc=this.blendSrc,s.blendDst=this.blendDst,s.blendEquation=this.blendEquation,s.blendSrcAlpha=this.blendSrcAlpha,s.blendDstAlpha=this.blendDstAlpha,s.blendEquationAlpha=this.blendEquationAlpha,s.blendColor=this.blendColor.getHex(),s.blendAlpha=this.blendAlpha,s.depthFunc=this.depthFunc,s.depthTest=this.depthTest,s.depthWrite=this.depthWrite,s.colorWrite=this.colorWrite,s.clipIntersection=this.clipIntersection,s.clipShadows=this.clipShadows,s.stencilWriteMask=this.stencilWriteMask,s.stencilFunc=this.stencilFunc,s.stencilRef=this.stencilRef,s.stencilFuncMask=this.stencilFuncMask,s.stencilFail=this.stencilFail,s.stencilZFail=this.stencilZFail,s.stencilZPass=this.stencilZPass,s.stencilWrite=this.stencilWrite,s.polygonOffset=this.polygonOffset,s.polygonOffsetFactor=this.polygonOffsetFactor,s.polygonOffsetUnits=this.polygonOffsetUnits,s.dithering=this.dithering,s.alphaTest=this.alphaTest,s.alphaHash=this.alphaHash,s.alphaToCoverage=this.alphaToCoverage,s.premultipliedAlpha=this.premultipliedAlpha,s.forceSinglePass=this.forceSinglePass,s.allowOverride=this.allowOverride,s.visible=this.visible,s.toneMapped=this.toneMapped,s.name=this.name,this.color&&this.color.isColor&&(s.color=this.color.getHex()),this.roughness!==void 0&&(s.roughness=this.roughness),this.metalness!==void 0&&(s.metalness=this.metalness),this.sheen!==void 0&&(s.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(s.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(s.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(s.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(s.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(s.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(s.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(s.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(s.shininess=this.shininess),this.clearcoat!==void 0&&(s.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(s.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(s.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(s.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(s.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,s.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(s.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(s.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(s.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(s.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(s.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(s.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(s.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(s.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(s.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(s.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(s.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(s.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(s.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(s.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(s.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(s.lightMap=this.lightMap.toJSON(e).uuid,s.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(s.aoMap=this.aoMap.toJSON(e).uuid,s.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(s.bumpMap=this.bumpMap.toJSON(e).uuid,s.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(s.normalMap=this.normalMap.toJSON(e).uuid,s.normalMapType=this.normalMapType,s.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(s.displacementMap=this.displacementMap.toJSON(e).uuid,s.displacementScale=this.displacementScale,s.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(s.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(s.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(s.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(s.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(s.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(s.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(s.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(s.combine=this.combine)),this.envMapRotation!==void 0&&(s.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(s.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(s.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(s.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(s.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(s.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(s.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(s.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(s.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(s.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(s.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(s.size=this.size),this.sizeAttenuation!==void 0&&(s.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(s.clippingPlanes=this.clippingPlanes.map(c=>c.toJSON())),this.rotation!==void 0&&(s.rotation=this.rotation),this.depthPacking!==void 0&&(s.depthPacking=this.depthPacking),this.linewidth!==void 0&&(s.linewidth=this.linewidth),this.linecap!==void 0&&(s.linecap=this.linecap),this.linejoin!==void 0&&(s.linejoin=this.linejoin),this.dashSize!==void 0&&(s.dashSize=this.dashSize),this.gapSize!==void 0&&(s.gapSize=this.gapSize),this.scale!==void 0&&(s.scale=this.scale),this.wireframe!==void 0&&(s.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(s.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(s.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(s.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(s.flatShading=this.flatShading),this.fog!==void 0&&(s.fog=this.fog),Object.keys(this.userData).length>0&&(s.userData=this.userData);function l(c){const f=[];for(const p in c){const m=c[p];delete m.metadata,f.push(m)}return f}if(i){const c=l(e.textures),f=l(e.images);c.length>0&&(s.textures=c),f.length>0&&(s.images=f)}return s}fromJSON(e,i){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Lt().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(s=>new $i().fromJSON(s))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=i[e.map]||null),e.matcap!==void 0&&(this.matcap=i[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=i[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=i[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=i[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let s=e.normalScale;Array.isArray(s)===!1&&(s=[s,s]),this.normalScale=new st().fromArray(s)}return e.displacementMap!==void 0&&(this.displacementMap=i[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=i[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=i[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=i[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=i[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=i[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=i[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=i[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=i[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=i[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=i[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=i[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=i[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=i[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new st().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=i[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=i[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=i[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=i[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=i[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=i[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=i[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const i=e.clippingPlanes;let s=null;if(i!==null){const l=i.length;s=new Array(l);for(let c=0;c!==l;++c)s[c]=i[c].clone()}return this.clippingPlanes=s,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const wa=new ae,ih=new ae,Dc=new ae,Lc=new ae;class Dp{constructor(e=new ae,i=new ae(0,0,-1)){this.origin=e,this.direction=i}set(e,i){return this.origin.copy(e),this.direction.copy(i),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,i){return i.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,wa)),this}closestPointToPoint(e,i){i.subVectors(e,this.origin);const s=i.dot(this.direction);return s<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,s)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const i=wa.subVectors(e,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(e):(wa.copy(this.origin).addScaledVector(this.direction,i),wa.distanceToSquared(e))}distanceSqToSegment(e,i,s,l){ih.copy(e).add(i).multiplyScalar(.5),Dc.copy(i).sub(e).normalize(),Lc.copy(this.origin).sub(ih);const c=e.distanceTo(i)*.5,f=-this.direction.dot(Dc),p=Lc.dot(this.direction),m=-Lc.dot(Dc),h=Lc.lengthSq(),_=Math.abs(1-f*f);let v,g,x,M;if(_>0)if(v=f*m-p,g=f*p-m,M=c*_,v>=0)if(g>=-M)if(g<=M){const R=1/_;v*=R,g*=R,x=v*(v+f*g+2*p)+g*(f*v+g+2*m)+h}else g=c,v=Math.max(0,-(f*g+p)),x=-v*v+g*(g+2*m)+h;else g=-c,v=Math.max(0,-(f*g+p)),x=-v*v+g*(g+2*m)+h;else g<=-M?(v=Math.max(0,-(-f*c+p)),g=v>0?-c:Math.min(Math.max(-c,-m),c),x=-v*v+g*(g+2*m)+h):g<=M?(v=0,g=Math.min(Math.max(-c,-m),c),x=g*(g+2*m)+h):(v=Math.max(0,-(f*c+p)),g=v>0?c:Math.min(Math.max(-c,-m),c),x=-v*v+g*(g+2*m)+h);else g=f>0?-c:c,v=Math.max(0,-(f*g+p)),x=-v*v+g*(g+2*m)+h;return s&&s.copy(this.origin).addScaledVector(this.direction,v),l&&l.copy(ih).addScaledVector(Dc,g),x}intersectSphere(e,i){if(e.radius<0)return null;wa.subVectors(e.center,this.origin);const s=wa.dot(this.direction),l=wa.dot(wa)-s*s,c=e.radius*e.radius;if(l>c)return null;const f=Math.sqrt(c-l),p=s-f,m=s+f;return m<0?null:p<0?this.at(m,i):this.at(p,i)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const i=e.normal.dot(this.direction);if(i===0)return e.distanceToPoint(this.origin)===0?0:null;const s=-(this.origin.dot(e.normal)+e.constant)/i;return s>=0?s:null}intersectPlane(e,i){const s=this.distanceToPlane(e);return s===null?null:this.at(s,i)}intersectsPlane(e){const i=e.distanceToPoint(this.origin);return i===0||e.normal.dot(this.direction)*i<0}intersectBox(e,i){let s,l,c,f,p,m;const h=1/this.direction.x,_=1/this.direction.y,v=1/this.direction.z,g=this.origin;return h>=0?(s=(e.min.x-g.x)*h,l=(e.max.x-g.x)*h):(s=(e.max.x-g.x)*h,l=(e.min.x-g.x)*h),_>=0?(c=(e.min.y-g.y)*_,f=(e.max.y-g.y)*_):(c=(e.max.y-g.y)*_,f=(e.min.y-g.y)*_),s>f||c>l||((c>s||isNaN(s))&&(s=c),(f<l||isNaN(l))&&(l=f),v>=0?(p=(e.min.z-g.z)*v,m=(e.max.z-g.z)*v):(p=(e.max.z-g.z)*v,m=(e.min.z-g.z)*v),s>m||p>l)||((p>s||s!==s)&&(s=p),(m<l||l!==l)&&(l=m),l<0)?null:this.at(s>=0?s:l,i)}intersectsBox(e){return this.intersectBox(e,wa)!==null}intersectTriangle(e,i,s,l,c){const f=this.origin,p=this.direction,m=p.x,h=p.y,_=p.z,v=e.x-f.x,g=e.y-f.y,x=e.z-f.z,M=i.x-f.x,R=i.y-f.y,y=i.z-f.z,S=s.x-f.x,O=s.y-f.y,D=s.z-f.z,w=Math.abs(m),P=Math.abs(h),N=Math.abs(_);let I,E,F,G,X,Q,se,k,W,B,H,le;if(w>=P&&w>=N?(F=m,Q=v,W=M,le=S,m>=0?(I=h,E=_,G=g,X=x,se=R,k=y,B=O,H=D):(I=_,E=h,G=x,X=g,se=y,k=R,B=D,H=O)):P>=N?(F=h,Q=g,W=R,le=O,h>=0?(I=_,E=m,G=x,X=v,se=y,k=M,B=D,H=S):(I=m,E=_,G=v,X=x,se=M,k=y,B=S,H=D)):(F=_,Q=x,W=y,le=D,_>=0?(I=m,E=h,G=v,X=g,se=M,k=R,B=S,H=O):(I=h,E=m,G=g,X=v,se=R,k=M,B=O,H=S)),F===0)return null;const te=I/F,ie=E/F,U=1/F,J=G-te*Q,he=X-ie*Q,be=se-te*W,Re=k-ie*W,Oe=B-te*le,ne=H-ie*le,ve=Oe*Re-ne*be,Ce=J*ne-he*Oe,nt=be*he-Re*J;if(l){if(ve<0||Ce<0||nt<0)return null}else if((ve<0||Ce<0||nt<0)&&(ve>0||Ce>0||nt>0))return null;const Se=ve+Ce+nt;if(Se===0)return null;const Ge=U*(ve*Q+Ce*W+nt*le);return(Se>0?Ge<0:Ge>0)?null:this.at(Ge/Se,c)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Lp extends ul{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ws,this.combine=gx,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const tv=new ln,Os=new Dp,Uc=new _u,nv=new ae,Oc=new ae,Pc=new ae,Ic=new ae,ah=new ae,Fc=new ae,iv=new ae,Bc=new ae;class Gi extends si{constructor(e=new _i,i=new Lp){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,f=l.length;c<f;c++){const p=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[p]=c}}}}getVertexPosition(e,i){const s=this.geometry,l=s.attributes.position,c=s.morphAttributes.position,f=s.morphTargetsRelative;i.fromBufferAttribute(l,e);const p=this.morphTargetInfluences;if(c&&p){Fc.set(0,0,0);for(let m=0,h=c.length;m<h;m++){const _=p[m],v=c[m];_!==0&&(ah.fromBufferAttribute(v,e),f?Fc.addScaledVector(ah,_):Fc.addScaledVector(ah.sub(i),_))}i.add(Fc)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,i){const s=this.geometry,l=this.material,c=this.matrixWorld;l!==void 0&&(s.boundingSphere===null&&s.computeBoundingSphere(),Uc.copy(s.boundingSphere),Uc.applyMatrix4(c),Os.copy(e.ray).recast(e.near),!(Uc.containsPoint(Os.origin)===!1&&(Os.intersectSphere(Uc,nv)===null||Os.origin.distanceToSquared(nv)>(e.far-e.near)**2))&&(tv.copy(c).invert(),Os.copy(e.ray).applyMatrix4(tv),!(s.boundingBox!==null&&Os.intersectsBox(s.boundingBox)===!1)&&this._computeIntersections(e,i,Os)))}_computeIntersections(e,i,s){let l;const c=this.geometry,f=this.material,p=c.index,m=c.attributes.position,h=c.attributes.uv,_=c.attributes.uv1,v=c.attributes.normal,g=c.groups,x=c.drawRange;if(p!==null)if(Array.isArray(f))for(let M=0,R=g.length;M<R;M++){const y=g[M],S=f[y.materialIndex],O=Math.max(y.start,x.start),D=Math.min(p.count,Math.min(y.start+y.count,x.start+x.count));for(let w=O,P=D;w<P;w+=3){const N=p.getX(w),I=p.getX(w+1),E=p.getX(w+2);l=zc(this,S,e,s,h,_,v,N,I,E),l&&(l.faceIndex=Math.floor(w/3),l.face.materialIndex=y.materialIndex,i.push(l))}}else{const M=Math.max(0,x.start),R=Math.min(p.count,x.start+x.count);for(let y=M,S=R;y<S;y+=3){const O=p.getX(y),D=p.getX(y+1),w=p.getX(y+2);l=zc(this,f,e,s,h,_,v,O,D,w),l&&(l.faceIndex=Math.floor(y/3),i.push(l))}}else if(m!==void 0)if(Array.isArray(f))for(let M=0,R=g.length;M<R;M++){const y=g[M],S=f[y.materialIndex],O=Math.max(y.start,x.start),D=Math.min(m.count,Math.min(y.start+y.count,x.start+x.count));for(let w=O,P=D;w<P;w+=3){const N=w,I=w+1,E=w+2;l=zc(this,S,e,s,h,_,v,N,I,E),l&&(l.faceIndex=Math.floor(w/3),l.face.materialIndex=y.materialIndex,i.push(l))}}else{const M=Math.max(0,x.start),R=Math.min(m.count,x.start+x.count);for(let y=M,S=R;y<S;y+=3){const O=y,D=y+1,w=y+2;l=zc(this,f,e,s,h,_,v,O,D,w),l&&(l.faceIndex=Math.floor(y/3),i.push(l))}}}}function mE(r,e,i,s,l,c,f,p){let m;if(e.side===ai?m=s.intersectTriangle(f,c,l,!0,p):m=s.intersectTriangle(l,c,f,e.side===Vs,p),m===null)return null;Bc.copy(p),Bc.applyMatrix4(r.matrixWorld);const h=i.ray.origin.distanceTo(Bc);return h<i.near||h>i.far?null:{distance:h,point:Bc.clone(),object:r}}function zc(r,e,i,s,l,c,f,p,m,h){r.getVertexPosition(p,Oc),r.getVertexPosition(m,Pc),r.getVertexPosition(h,Ic);const _=mE(r,e,i,s,Oc,Pc,Ic,iv);if(_){const v=new ae;Hi.getBarycoord(iv,Oc,Pc,Ic,v),l&&(_.uv=Hi.getInterpolatedAttribute(l,p,m,h,v,new st)),c&&(_.uv1=Hi.getInterpolatedAttribute(c,p,m,h,v,new st)),f&&(_.normal=Hi.getInterpolatedAttribute(f,p,m,h,v,new ae),_.normal.dot(s.direction)>0&&_.normal.multiplyScalar(-1));const g={a:p,b:m,c:h,normal:new ae,materialIndex:0};Hi.getNormal(Oc,Pc,Ic,g.normal),_.face=g,_.barycoord=v}return _}class vu extends Kn{constructor(e=null,i=1,s=1,l,c,f,p,m,h=fn,_=fn,v,g){super(null,f,p,m,h,_,l,c,v,g),this.isDataTexture=!0,this.image={data:e,width:i,height:s},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class av extends Vi{constructor(e,i,s,l=1){super(e,i,s),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=l}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ps=new _u,gE=new st(.5,.5),Hc=new ae;class Dx{constructor(e=new $i,i=new $i,s=new $i,l=new $i,c=new $i,f=new $i){this.planes=[e,i,s,l,c,f]}set(e,i,s,l,c,f){const p=this.planes;return p[0].copy(e),p[1].copy(i),p[2].copy(s),p[3].copy(l),p[4].copy(c),p[5].copy(f),this}copy(e){const i=this.planes;for(let s=0;s<6;s++)i[s].copy(e.planes[s]);return this}setFromProjectionMatrix(e,i=na,s=!1){const l=this.planes,c=e.elements,f=c[0],p=c[1],m=c[2],h=c[3],_=c[4],v=c[5],g=c[6],x=c[7],M=c[8],R=c[9],y=c[10],S=c[11],O=c[12],D=c[13],w=c[14],P=c[15];if(l[0].setComponents(h-f,x-_,S-M,P-O).normalize(),l[1].setComponents(h+f,x+_,S+M,P+O).normalize(),l[2].setComponents(h+p,x+v,S+R,P+D).normalize(),l[3].setComponents(h-p,x-v,S-R,P-D).normalize(),s)l[4].setComponents(m,g,y,w).normalize(),l[5].setComponents(h-m,x-g,S-y,P-w).normalize();else if(l[4].setComponents(h-m,x-g,S-y,P-w).normalize(),i===na)l[5].setComponents(h+m,x+g,S+y,P+w).normalize();else if(i===uu)l[5].setComponents(m,g,y,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ps.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const i=e.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),Ps.copy(i.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ps)}intersectsSprite(e){Ps.center.set(0,0,0);const i=gE.distanceTo(e.center);return Ps.radius=.7071067811865476+i,Ps.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ps)}intersectsSphere(e){const i=this.planes,s=e.center,l=-e.radius;for(let c=0;c<6;c++)if(i[c].distanceToPoint(s)<l)return!1;return!0}intersectsBox(e){const i=this.planes;for(let s=0;s<6;s++){const l=i[s];if(Hc.x=l.normal.x>0?e.max.x:e.min.x,Hc.y=l.normal.y>0?e.max.y:e.min.y,Hc.z=l.normal.z>0?e.max.z:e.min.z,l.distanceToPoint(Hc)<0)return!1}return!0}containsPoint(e){const i=this.planes;for(let s=0;s<6;s++)if(i[s].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Lx extends ul{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Lt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const sv=new ln,lp=new Dp,kc=new _u,Vc=new ae;class _E extends si{constructor(e=new _i,i=new Lx){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,i){const s=this.geometry,l=this.matrixWorld,c=e.params.Points.threshold,f=s.drawRange;if(s.boundingSphere===null&&s.computeBoundingSphere(),kc.copy(s.boundingSphere),kc.applyMatrix4(l),kc.radius+=c,e.ray.intersectsSphere(kc)===!1)return;sv.copy(l).invert(),lp.copy(e.ray).applyMatrix4(sv);const p=c/((this.scale.x+this.scale.y+this.scale.z)/3),m=p*p,h=s.index,v=s.attributes.position;if(h!==null){const g=Math.max(0,f.start),x=Math.min(h.count,f.start+f.count);for(let M=g,R=x;M<R;M++){const y=h.getX(M);Vc.fromBufferAttribute(v,y),rv(Vc,y,m,l,e,i,this)}}else{const g=Math.max(0,f.start),x=Math.min(v.count,f.start+f.count);for(let M=g,R=x;M<R;M++)Vc.fromBufferAttribute(v,M),rv(Vc,M,m,l,e,i,this)}}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,f=l.length;c<f;c++){const p=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[p]=c}}}}}function rv(r,e,i,s,l,c,f){const p=lp.distanceSqToPoint(r);if(p<i){const m=new ae;lp.closestPointToPoint(r,m),m.applyMatrix4(s);const h=l.ray.origin.distanceTo(m);if(h<l.near||h>l.far)return;c.push({distance:h,distanceToRay:Math.sqrt(p),point:m,index:e,face:null,faceIndex:null,barycoord:null,object:f})}}class Ux extends Kn{constructor(e=[],i=Gs,s,l,c,f,p,m,h,_){super(e,i,s,l,c,f,p,m,h,_),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class ol extends Kn{constructor(e,i,s=sa,l,c,f,p=fn,m=fn,h,_=La,v=1){if(_!==La&&_!==Hs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const g={width:e,height:i,depth:v};super(g,l,c,f,p,m,_,s,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Np(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const i=super.toJSON(e);return i.compareFunction=this.compareFunction,i}}class vE extends ol{constructor(e,i=sa,s=Gs,l,c,f=fn,p=fn,m,h=La){const _={width:e,height:e,depth:1},v=[_,_,_,_,_,_];super(e,e,i,s,l,c,f,p,m,h),this.image=v,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Ox extends Kn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class fl extends _i{constructor(e=1,i=1,s=1,l=1,c=1,f=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:i,depth:s,widthSegments:l,heightSegments:c,depthSegments:f};const p=this;l=Math.floor(l),c=Math.floor(c),f=Math.floor(f);const m=[],h=[],_=[],v=[];let g=0,x=0;M("z","y","x",-1,-1,s,i,e,f,c,0),M("z","y","x",1,-1,s,i,-e,f,c,1),M("x","z","y",1,1,e,s,i,l,f,2),M("x","z","y",1,-1,e,s,-i,l,f,3),M("x","y","z",1,-1,e,i,s,l,c,4),M("x","y","z",-1,-1,e,i,-s,l,c,5),this.setIndex(m),this.setAttribute("position",new Hn(h,3)),this.setAttribute("normal",new Hn(_,3)),this.setAttribute("uv",new Hn(v,2));function M(R,y,S,O,D,w,P,N,I,E,F){const G=w/I,X=P/E,Q=w/2,se=P/2,k=N/2,W=I+1,B=E+1;let H=0,le=0;const te=new ae;for(let ie=0;ie<B;ie++){const U=ie*X-se;for(let J=0;J<W;J++){const he=J*G-Q;te[R]=he*O,te[y]=U*D,te[S]=k,h.push(te.x,te.y,te.z),te[R]=0,te[y]=0,te[S]=N>0?1:-1,_.push(te.x,te.y,te.z),v.push(J/I),v.push(1-ie/E),H+=1}}for(let ie=0;ie<E;ie++)for(let U=0;U<I;U++){const J=g+U+W*ie,he=g+U+W*(ie+1),be=g+(U+1)+W*(ie+1),Re=g+(U+1)+W*ie;m.push(J,he,Re),m.push(he,be,Re),le+=6}p.addGroup(x,le,F),x+=le,g+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new fl(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class xu extends _i{constructor(e=1,i=1,s=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:i,widthSegments:s,heightSegments:l};const c=e/2,f=i/2,p=Math.floor(s),m=Math.floor(l),h=p+1,_=m+1,v=e/p,g=i/m,x=[],M=[],R=[],y=[];for(let S=0;S<_;S++){const O=S*g-f;for(let D=0;D<h;D++){const w=D*v-c;M.push(w,-O,0),R.push(0,0,1),y.push(D/p),y.push(1-S/m)}}for(let S=0;S<m;S++)for(let O=0;O<p;O++){const D=O+h*S,w=O+h*(S+1),P=O+1+h*(S+1),N=O+1+h*S;x.push(D,w,N),x.push(w,P,N)}this.setIndex(x),this.setAttribute("position",new Hn(M,3)),this.setAttribute("normal",new Hn(R,3)),this.setAttribute("uv",new Hn(y,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new xu(e.width,e.height,e.widthSegments,e.heightSegments)}}function Xr(r){const e={};for(const i in r){e[i]={};for(const s in r[i]){const l=r[i][s];if(ov(l))l.isRenderTargetTexture?(ft("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][s]=null):e[i][s]=l.clone();else if(Array.isArray(l))if(ov(l[0])){const c=[];for(let f=0,p=l.length;f<p;f++)c[f]=l[f].clone();e[i][s]=c}else e[i][s]=l.slice();else e[i][s]=l}}return e}function qn(r){const e={};for(let i=0;i<r.length;i++){const s=Xr(r[i]);for(const l in s)e[l]=s[l]}return e}function ov(r){return r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)}function xE(r){const e=[];for(let i=0;i<r.length;i++)e.push(r[i].clone());return e}function Px(r){const e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Dt.workingColorSpace}const ll={clone:Xr,merge:qn};var SE=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yE=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Rn extends ul{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=SE,this.fragmentShader=yE,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Xr(e.uniforms),this.uniformsGroups=xE(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const i=super.toJSON(e);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const f=this.uniforms[l].value;f&&f.isTexture?i.uniforms[l]={type:"t",value:f.toJSON(e).uuid}:f&&f.isColor?i.uniforms[l]={type:"c",value:f.getHex()}:f&&f.isVector2?i.uniforms[l]={type:"v2",value:f.toArray()}:f&&f.isVector3?i.uniforms[l]={type:"v3",value:f.toArray()}:f&&f.isVector4?i.uniforms[l]={type:"v4",value:f.toArray()}:f&&f.isMatrix3?i.uniforms[l]={type:"m3",value:f.toArray()}:f&&f.isMatrix4?i.uniforms[l]={type:"m4",value:f.toArray()}:i.uniforms[l]={value:f}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const s={};for(const l in this.extensions)this.extensions[l]===!0&&(s[l]=!0);return Object.keys(s).length>0&&(i.extensions=s),i}fromJSON(e,i){if(super.fromJSON(e,i),e.uniforms!==void 0)for(const s in e.uniforms){const l=e.uniforms[s];switch(this.uniforms[s]={},l.type){case"t":this.uniforms[s].value=i[l.value]||null;break;case"c":this.uniforms[s].value=new Lt().setHex(l.value);break;case"v2":this.uniforms[s].value=new st().fromArray(l.value);break;case"v3":this.uniforms[s].value=new ae().fromArray(l.value);break;case"v4":this.uniforms[s].value=new on().fromArray(l.value);break;case"m3":this.uniforms[s].value=new pt().fromArray(l.value);break;case"m4":this.uniforms[s].value=new ln().fromArray(l.value);break;default:this.uniforms[s].value=l.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const s in e.extensions)this.extensions[s]=e.extensions[s];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Ix extends Rn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class ME extends ul{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=pb,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class bE extends ul{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const lv={enabled:!1,files:{},add:function(r,e){this.enabled!==!1&&(cv(r)||(this.files[r]=e))},get:function(r){if(this.enabled!==!1&&!cv(r))return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}};function cv(r){try{const e=r.slice(r.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}class EE{constructor(e,i,s){const l=this;let c=!1,f=0,p=0,m;const h=[];this.onStart=void 0,this.onLoad=e,this.onProgress=i,this.onError=s,this._abortController=null,this.itemStart=function(_){p++,c===!1&&l.onStart!==void 0&&l.onStart(_,f,p),c=!0},this.itemEnd=function(_){f++,l.onProgress!==void 0&&l.onProgress(_,f,p),f===p&&(c=!1,l.onLoad!==void 0&&l.onLoad())},this.itemError=function(_){l.onError!==void 0&&l.onError(_)},this.resolveURL=function(_){return _=_.normalize("NFC"),m?m(_):_},this.setURLModifier=function(_){return m=_,this},this.addHandler=function(_,v){return h.push(_,v),this},this.removeHandler=function(_){const v=h.indexOf(_);return v!==-1&&h.splice(v,2),this},this.getHandler=function(_){for(let v=0,g=h.length;v<g;v+=2){const x=h[v],M=h[v+1];if(x.global&&(x.lastIndex=0),x.test(_))return M}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const TE=new EE;class Up{constructor(e){this.manager=e!==void 0?e:TE,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,i){const s=this;return new Promise(function(l,c){s.load(e,l,i,c)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}}Up.DEFAULT_MATERIAL_NAME="__DEFAULT";const Ca={};class AE extends Error{constructor(e,i){super(e),this.response=i}}class RE extends Up{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,i,s,l){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const c=lv.get(`file:${e}`);if(c!==void 0){this.manager.itemStart(e),setTimeout(()=>{i&&i(c),this.manager.itemEnd(e)},0);return}if(Ca[e]!==void 0){Ca[e].push({onLoad:i,onProgress:s,onError:l});return}Ca[e]=[],Ca[e].push({onLoad:i,onProgress:s,onError:l});const f=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),p=this.mimeType,m=this.responseType;fetch(f).then(h=>{if(h.status===200||h.status===0){if(h.status===0&&ft("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||h.body===void 0||h.body.getReader===void 0)return h;const _=Ca[e],v=h.body.getReader(),g=h.headers.get("X-File-Size")||h.headers.get("Content-Length"),x=g?parseInt(g):0,M=x!==0;let R=0;const y=new ReadableStream({start(S){O();function O(){v.read().then(({done:D,value:w})=>{if(D)S.close();else{R+=w.byteLength;const P=new ProgressEvent("progress",{lengthComputable:M,loaded:R,total:x});for(let N=0,I=_.length;N<I;N++){const E=_[N];E.onProgress&&E.onProgress(P)}S.enqueue(w),O()}},D=>{S.error(D)})}}});return new Response(y)}else throw new AE(`fetch for "${h.url}" responded with ${h.status}: ${h.statusText}`,h)}).then(h=>{switch(m){case"arraybuffer":return h.arrayBuffer();case"blob":return h.blob();case"document":return h.text().then(_=>new DOMParser().parseFromString(_,p));case"json":return h.json();default:if(p==="")return h.text();{const v=/charset="?([^;"\s]*)"?/i.exec(p),g=v&&v[1]?v[1].toLowerCase():void 0,x=new TextDecoder(g);return h.arrayBuffer().then(M=>x.decode(M))}}}).then(h=>{lv.add(`file:${e}`,h);const _=Ca[e];delete Ca[e];for(let v=0,g=_.length;v<g;v++){const x=_[v];x.onLoad&&x.onLoad(h)}}).catch(h=>{const _=Ca[e];if(_===void 0)throw this.manager.itemError(e),h;delete Ca[e];for(let v=0,g=_.length;v<g;v++){const x=_[v];x.onError&&x.onError(h)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}const Gc=new ae,Xc=new Yr,Qi=new ae;class Fx extends si{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ln,this.projectionMatrix=new ln,this.projectionMatrixInverse=new ln,this.coordinateSystem=na,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,i){return super.copy(e,i),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Gc,Xc,Qi),Qi.x===1&&Qi.y===1&&Qi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Gc,Xc,Qi.set(1,1,1)).invert()}updateWorldMatrix(e,i,s=!1){super.updateWorldMatrix(e,i,s),this.matrixWorld.decompose(Gc,Xc,Qi),Qi.x===1&&Qi.y===1&&Qi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Gc,Xc,Qi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const us=new ae,uv=new st,fv=new st;class Ci extends Fx{constructor(e=50,i=1,s=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=s,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const i=.5*this.getFilmHeight()/e;this.fov=rl*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(tl*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return rl*2*Math.atan(Math.tan(tl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,i,s){us.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(us.x,us.y).multiplyScalar(-e/us.z),us.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),s.set(us.x,us.y).multiplyScalar(-e/us.z)}getViewSize(e,i){return this.getViewBounds(e,uv,fv),i.subVectors(fv,uv)}setViewOffset(e,i,s,l,c,f){this.aspect=e/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=f,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let i=e*Math.tan(tl*.5*this.fov)/this.zoom,s=2*i,l=this.aspect*s,c=-.5*l;const f=this.view;if(this.view!==null&&this.view.enabled){const m=f.fullWidth,h=f.fullHeight;c+=f.offsetX*l/m,i-=f.offsetY*s/h,l*=f.width/m,s*=f.height/h}const p=this.filmOffset;p!==0&&(c+=e*p/this.getFilmWidth()),this.projectionMatrix.makePerspective(c,c+l,i,i-s,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}class Op extends Fx{constructor(e=-1,i=1,s=1,l=-1,c=.1,f=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=i,this.top=s,this.bottom=l,this.near=c,this.far=f,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,i,s,l,c,f){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=f,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),s=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let c=s-e,f=s+e,p=l+i,m=l-i;if(this.view!==null&&this.view.enabled){const h=(this.right-this.left)/this.view.fullWidth/this.zoom,_=(this.top-this.bottom)/this.view.fullHeight/this.zoom;c+=h*this.view.offsetX,f=c+h*this.view.width,p-=_*this.view.offsetY,m=p-_*this.view.height}this.projectionMatrix.makeOrthographic(c,f,p,m,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}class wE extends _i{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){const e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}}const Pr=-90,Ir=1;class CE extends si{constructor(e,i,s){super(),this.type="CubeCamera",this.renderTarget=s,this.coordinateSystem=null,this.activeMipmapLevel=0;const l=new Ci(Pr,Ir,e,i);l.layers=this.layers,this.add(l);const c=new Ci(Pr,Ir,e,i);c.layers=this.layers,this.add(c);const f=new Ci(Pr,Ir,e,i);f.layers=this.layers,this.add(f);const p=new Ci(Pr,Ir,e,i);p.layers=this.layers,this.add(p);const m=new Ci(Pr,Ir,e,i);m.layers=this.layers,this.add(m);const h=new Ci(Pr,Ir,e,i);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){const e=this.coordinateSystem,i=this.children.concat(),[s,l,c,f,p,m]=i;for(const h of i)this.remove(h);if(e===na)s.up.set(0,1,0),s.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),c.up.set(0,0,-1),c.lookAt(0,1,0),f.up.set(0,0,1),f.lookAt(0,-1,0),p.up.set(0,1,0),p.lookAt(0,0,1),m.up.set(0,1,0),m.lookAt(0,0,-1);else if(e===uu)s.up.set(0,-1,0),s.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),c.up.set(0,0,1),c.lookAt(0,1,0),f.up.set(0,0,-1),f.lookAt(0,-1,0),p.up.set(0,-1,0),p.lookAt(0,0,1),m.up.set(0,-1,0),m.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const h of i)this.add(h),h.updateMatrixWorld()}update(e,i){this.parent===null&&this.updateMatrixWorld();const{renderTarget:s,activeMipmapLevel:l}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[c,f,p,m,h,_]=this.children,v=e.getRenderTarget(),g=e.getActiveCubeFace(),x=e.getActiveMipmapLevel(),M=e.xr.enabled;e.xr.enabled=!1;const R=s.texture.generateMipmaps;s.texture.generateMipmaps=!1;let y=!1;e.isWebGLRenderer===!0?y=e.state.buffers.depth.getReversed():y=e.reversedDepthBuffer,e.setRenderTarget(s,0,l),y&&e.autoClear===!1&&e.clearDepth(),e.render(i,c),e.setRenderTarget(s,1,l),y&&e.autoClear===!1&&e.clearDepth(),e.render(i,f),e.setRenderTarget(s,2,l),y&&e.autoClear===!1&&e.clearDepth(),e.render(i,p),e.setRenderTarget(s,3,l),y&&e.autoClear===!1&&e.clearDepth(),e.render(i,m),e.setRenderTarget(s,4,l),y&&e.autoClear===!1&&e.clearDepth(),e.render(i,h),s.texture.generateMipmaps=R,e.setRenderTarget(s,5,l),y&&e.autoClear===!1&&e.clearDepth(),e.render(i,_),e.setRenderTarget(v,g,x),e.xr.enabled=M,s.texture.needsPMREMUpdate=!0}}class NE extends Ci{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}class DE{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=LE.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}}function LE(){this._document.hidden===!1&&this.reset()}const zp=class zp{constructor(e,i,s,l){this.elements=[1,0,0,1],e!==void 0&&this.set(e,i,s,l)}identity(){return this.set(1,0,0,1),this}fromArray(e,i=0){for(let s=0;s<4;s++)this.elements[s]=e[s+i];return this}set(e,i,s,l){const c=this.elements;return c[0]=e,c[2]=i,c[1]=s,c[3]=l,this}};zp.prototype.isMatrix2=!0;let dv=zp;function hv(r,e,i,s){const l=UE(s);switch(i){case Mx:return r*e;case Ex:return r*e/l.components*l.byteLength;case Ep:return r*e/l.components*l.byteLength;case Xs:return r*e*2/l.components*l.byteLength;case Tp:return r*e*2/l.components*l.byteLength;case bx:return r*e*3/l.components*l.byteLength;case jn:return r*e*4/l.components*l.byteLength;case Ap:return r*e*4/l.components*l.byteLength;case eu:case tu:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case nu:case iu:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Uh:case Ph:return Math.max(r,16)*Math.max(e,8)/4;case Lh:case Oh:return Math.max(r,8)*Math.max(e,8)/2;case Ih:case Fh:case zh:case Hh:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case Bh:case ru:case kh:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Vh:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Gh:return Math.floor((r+4)/5)*Math.floor((e+3)/4)*16;case Xh:return Math.floor((r+4)/5)*Math.floor((e+4)/5)*16;case Wh:return Math.floor((r+5)/6)*Math.floor((e+4)/5)*16;case qh:return Math.floor((r+5)/6)*Math.floor((e+5)/6)*16;case Yh:return Math.floor((r+7)/8)*Math.floor((e+4)/5)*16;case jh:return Math.floor((r+7)/8)*Math.floor((e+5)/6)*16;case Kh:return Math.floor((r+7)/8)*Math.floor((e+7)/8)*16;case Zh:return Math.floor((r+9)/10)*Math.floor((e+4)/5)*16;case Qh:return Math.floor((r+9)/10)*Math.floor((e+5)/6)*16;case Jh:return Math.floor((r+9)/10)*Math.floor((e+7)/8)*16;case $h:return Math.floor((r+9)/10)*Math.floor((e+9)/10)*16;case ep:return Math.floor((r+11)/12)*Math.floor((e+9)/10)*16;case tp:return Math.floor((r+11)/12)*Math.floor((e+11)/12)*16;case np:case ip:case ap:return Math.ceil(r/4)*Math.ceil(e/4)*16;case sp:case rp:return Math.ceil(r/4)*Math.ceil(e/4)*8;case ou:case op:return Math.ceil(r/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${i} format.`)}function UE(r){switch(r){case Ni:case vx:return{byteLength:1,components:1};case al:case xx:case kn:return{byteLength:2,components:1};case Mp:case bp:return{byteLength:2,components:4};case sa:case yp:case ii:return{byteLength:4,components:1};case Sx:case yx:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${r}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:hp}}));typeof window<"u"&&(window.__THREE__?ft("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=hp);function Bx(){let r=null,e=!1,i=null,s=null;function l(c,f){s=r.requestAnimationFrame(l),i(c,f)}return{start:function(){e!==!0&&i!==null&&r!==null&&(s=r.requestAnimationFrame(l),e=!0)},stop:function(){r!==null&&r.cancelAnimationFrame(s),e=!1},setAnimationLoop:function(c){i=c},setContext:function(c){r=c}}}function OE(r){const e=new WeakMap;function i(p,m){const h=p.array,_=p.usage,v=h.byteLength,g=r.createBuffer();r.bindBuffer(m,g),r.bufferData(m,h,_),p.onUploadCallback();let x;if(h instanceof Float32Array)x=r.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)x=r.HALF_FLOAT;else if(h instanceof Uint16Array)p.isFloat16BufferAttribute?x=r.HALF_FLOAT:x=r.UNSIGNED_SHORT;else if(h instanceof Int16Array)x=r.SHORT;else if(h instanceof Uint32Array)x=r.UNSIGNED_INT;else if(h instanceof Int32Array)x=r.INT;else if(h instanceof Int8Array)x=r.BYTE;else if(h instanceof Uint8Array)x=r.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)x=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:x,bytesPerElement:h.BYTES_PER_ELEMENT,version:p.version,size:v}}function s(p,m,h){const _=m.array,v=m.updateRanges;if(r.bindBuffer(h,p),v.length===0)r.bufferSubData(h,0,_);else{v.sort((x,M)=>x.start-M.start);let g=0;for(let x=1;x<v.length;x++){const M=v[g],R=v[x];R.start<=M.start+M.count+1?M.count=Math.max(M.count,R.start+R.count-M.start):(++g,v[g]=R)}v.length=g+1;for(let x=0,M=v.length;x<M;x++){const R=v[x];r.bufferSubData(h,R.start*_.BYTES_PER_ELEMENT,_,R.start,R.count)}m.clearUpdateRanges()}m.onUploadCallback()}function l(p){return p.isInterleavedBufferAttribute&&(p=p.data),e.get(p)}function c(p){p.isInterleavedBufferAttribute&&(p=p.data);const m=e.get(p);m&&(r.deleteBuffer(m.buffer),e.delete(p))}function f(p,m){if(p.isInterleavedBufferAttribute&&(p=p.data),p.isGLBufferAttribute){const _=e.get(p);(!_||_.version<p.version)&&e.set(p,{buffer:p.buffer,type:p.type,bytesPerElement:p.elementSize,version:p.version});return}const h=e.get(p);if(h===void 0)e.set(p,i(p,m));else if(h.version<p.version){if(h.size!==p.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(h.buffer,p,m),h.version=p.version}}return{get:l,remove:c,update:f}}var PE=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,IE=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,FE=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,BE=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zE=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,HE=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,kE=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,VE=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,GE=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,XE=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,WE=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,qE=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,YE=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,jE=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,KE=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ZE=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,QE=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,JE=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,$E=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,e1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,t1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,n1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,i1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,a1=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,s1=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,r1=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,o1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,l1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,c1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,u1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,f1="gl_FragColor = linearToOutputTexel( gl_FragColor );",d1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,h1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,p1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,m1=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,g1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,v1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,x1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,S1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,y1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,M1=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,b1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,E1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,T1=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,A1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,R1=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,w1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,C1=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,N1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,D1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,L1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,U1=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,O1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,P1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,I1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,F1=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,B1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,z1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,H1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,k1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,V1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,G1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,X1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,W1=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,q1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Y1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,j1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,K1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Z1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Q1=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,J1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,eT=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,tT=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nT=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,iT=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,aT=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,sT=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rT=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,oT=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,lT=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,cT=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,uT=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,fT=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,dT=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,hT=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,pT=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,mT=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,gT=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_T=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,vT=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,xT=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ST=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yT=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,MT=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,bT=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ET=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,TT=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,AT=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,RT=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,wT=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,CT=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,NT=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,DT=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,LT=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,UT=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,OT=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const PT=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,IT=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,FT=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,BT=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zT=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,HT=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kT=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,VT=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,GT=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,XT=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,WT=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qT=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,YT=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,jT=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,KT=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ZT=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,QT=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,JT=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$T=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,eA=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tA=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,nA=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,iA=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,aA=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sA=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,rA=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,oA=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lA=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cA=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,uA=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,fA=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,dA=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,hA=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,pA=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Mt={alphahash_fragment:PE,alphahash_pars_fragment:IE,alphamap_fragment:FE,alphamap_pars_fragment:BE,alphatest_fragment:zE,alphatest_pars_fragment:HE,aomap_fragment:kE,aomap_pars_fragment:VE,batching_pars_vertex:GE,batching_vertex:XE,begin_vertex:WE,beginnormal_vertex:qE,bsdfs:YE,iridescence_fragment:jE,bumpmap_pars_fragment:KE,clipping_planes_fragment:ZE,clipping_planes_pars_fragment:QE,clipping_planes_pars_vertex:JE,clipping_planes_vertex:$E,color_fragment:e1,color_pars_fragment:t1,color_pars_vertex:n1,color_vertex:i1,common:a1,cube_uv_reflection_fragment:s1,defaultnormal_vertex:r1,displacementmap_pars_vertex:o1,displacementmap_vertex:l1,emissivemap_fragment:c1,emissivemap_pars_fragment:u1,colorspace_fragment:f1,colorspace_pars_fragment:d1,envmap_fragment:h1,envmap_common_pars_fragment:p1,envmap_pars_fragment:m1,envmap_pars_vertex:g1,envmap_physical_pars_fragment:R1,envmap_vertex:_1,fog_vertex:v1,fog_pars_vertex:x1,fog_fragment:S1,fog_pars_fragment:y1,gradientmap_pars_fragment:M1,lightmap_pars_fragment:b1,lights_lambert_fragment:E1,lights_lambert_pars_fragment:T1,lights_pars_begin:A1,lights_toon_fragment:w1,lights_toon_pars_fragment:C1,lights_phong_fragment:N1,lights_phong_pars_fragment:D1,lights_physical_fragment:L1,lights_physical_pars_fragment:U1,lights_fragment_begin:O1,lights_fragment_maps:P1,lights_fragment_end:I1,lightprobes_pars_fragment:F1,logdepthbuf_fragment:B1,logdepthbuf_pars_fragment:z1,logdepthbuf_pars_vertex:H1,logdepthbuf_vertex:k1,map_fragment:V1,map_pars_fragment:G1,map_particle_fragment:X1,map_particle_pars_fragment:W1,metalnessmap_fragment:q1,metalnessmap_pars_fragment:Y1,morphinstance_vertex:j1,morphcolor_vertex:K1,morphnormal_vertex:Z1,morphtarget_pars_vertex:Q1,morphtarget_vertex:J1,normal_fragment_begin:$1,normal_fragment_maps:eT,normal_pars_fragment:tT,normal_pars_vertex:nT,normal_vertex:iT,normalmap_pars_fragment:aT,clearcoat_normal_fragment_begin:sT,clearcoat_normal_fragment_maps:rT,clearcoat_pars_fragment:oT,iridescence_pars_fragment:lT,opaque_fragment:cT,packing:uT,premultiplied_alpha_fragment:fT,project_vertex:dT,dithering_fragment:hT,dithering_pars_fragment:pT,roughnessmap_fragment:mT,roughnessmap_pars_fragment:gT,shadowmap_pars_fragment:_T,shadowmap_pars_vertex:vT,shadowmap_vertex:xT,shadowmask_pars_fragment:ST,skinbase_vertex:yT,skinning_pars_vertex:MT,skinning_vertex:bT,skinnormal_vertex:ET,specularmap_fragment:TT,specularmap_pars_fragment:AT,tonemapping_fragment:RT,tonemapping_pars_fragment:wT,transmission_fragment:CT,transmission_pars_fragment:NT,uv_pars_fragment:DT,uv_pars_vertex:LT,uv_vertex:UT,worldpos_vertex:OT,background_vert:PT,background_frag:IT,backgroundCube_vert:FT,backgroundCube_frag:BT,cube_vert:zT,cube_frag:HT,depth_vert:kT,depth_frag:VT,distance_vert:GT,distance_frag:XT,equirect_vert:WT,equirect_frag:qT,linedashed_vert:YT,linedashed_frag:jT,meshbasic_vert:KT,meshbasic_frag:ZT,meshlambert_vert:QT,meshlambert_frag:JT,meshmatcap_vert:$T,meshmatcap_frag:eA,meshnormal_vert:tA,meshnormal_frag:nA,meshphong_vert:iA,meshphong_frag:aA,meshphysical_vert:sA,meshphysical_frag:rA,meshtoon_vert:oA,meshtoon_frag:lA,points_vert:cA,points_frag:uA,shadow_vert:fA,shadow_frag:dA,sprite_vert:hA,sprite_frag:pA},Ve={common:{diffuse:{value:new Lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new pt},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new pt}},envmap:{envMap:{value:null},envMapRotation:{value:new pt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new pt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new pt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new pt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new pt},normalScale:{value:new st(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new pt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new pt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new pt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new pt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Lt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new ae},probesMax:{value:new ae},probesResolution:{value:new ae}},points:{diffuse:{value:new Lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0},uvTransform:{value:new pt}},sprite:{diffuse:{value:new Lt(16777215)},opacity:{value:1},center:{value:new st(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new pt},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0}}},ea={basic:{uniforms:qn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.fog]),vertexShader:Mt.meshbasic_vert,fragmentShader:Mt.meshbasic_frag},lambert:{uniforms:qn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,Ve.lights,{emissive:{value:new Lt(0)},envMapIntensity:{value:1}}]),vertexShader:Mt.meshlambert_vert,fragmentShader:Mt.meshlambert_frag},phong:{uniforms:qn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,Ve.lights,{emissive:{value:new Lt(0)},specular:{value:new Lt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Mt.meshphong_vert,fragmentShader:Mt.meshphong_frag},standard:{uniforms:qn([Ve.common,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.roughnessmap,Ve.metalnessmap,Ve.fog,Ve.lights,{emissive:{value:new Lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Mt.meshphysical_vert,fragmentShader:Mt.meshphysical_frag},toon:{uniforms:qn([Ve.common,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.gradientmap,Ve.fog,Ve.lights,{emissive:{value:new Lt(0)}}]),vertexShader:Mt.meshtoon_vert,fragmentShader:Mt.meshtoon_frag},matcap:{uniforms:qn([Ve.common,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,{matcap:{value:null}}]),vertexShader:Mt.meshmatcap_vert,fragmentShader:Mt.meshmatcap_frag},points:{uniforms:qn([Ve.points,Ve.fog]),vertexShader:Mt.points_vert,fragmentShader:Mt.points_frag},dashed:{uniforms:qn([Ve.common,Ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Mt.linedashed_vert,fragmentShader:Mt.linedashed_frag},depth:{uniforms:qn([Ve.common,Ve.displacementmap]),vertexShader:Mt.depth_vert,fragmentShader:Mt.depth_frag},normal:{uniforms:qn([Ve.common,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,{opacity:{value:1}}]),vertexShader:Mt.meshnormal_vert,fragmentShader:Mt.meshnormal_frag},sprite:{uniforms:qn([Ve.sprite,Ve.fog]),vertexShader:Mt.sprite_vert,fragmentShader:Mt.sprite_frag},background:{uniforms:{uvTransform:{value:new pt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Mt.background_vert,fragmentShader:Mt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new pt}},vertexShader:Mt.backgroundCube_vert,fragmentShader:Mt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Mt.cube_vert,fragmentShader:Mt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Mt.equirect_vert,fragmentShader:Mt.equirect_frag},distance:{uniforms:qn([Ve.common,Ve.displacementmap,{referencePosition:{value:new ae},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Mt.distance_vert,fragmentShader:Mt.distance_frag},shadow:{uniforms:qn([Ve.lights,Ve.fog,{color:{value:new Lt(0)},opacity:{value:1}}]),vertexShader:Mt.shadow_vert,fragmentShader:Mt.shadow_frag}};ea.physical={uniforms:qn([ea.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new pt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new pt},clearcoatNormalScale:{value:new st(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new pt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new pt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new pt},sheen:{value:0},sheenColor:{value:new Lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new pt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new pt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new pt},transmissionSamplerSize:{value:new st},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new pt},attenuationDistance:{value:0},attenuationColor:{value:new Lt(0)},specularColor:{value:new Lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new pt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new pt},anisotropyVector:{value:new st},anisotropyMap:{value:null},anisotropyMapTransform:{value:new pt}}]),vertexShader:Mt.meshphysical_vert,fragmentShader:Mt.meshphysical_frag};const Wc={r:0,b:0,g:0},mA=new ln,zx=new pt;zx.set(-1,0,0,0,1,0,0,0,1);function gA(r,e,i,s,l,c){const f=new Lt(0);let p=l===!0?0:1,m,h,_=null,v=0,g=null;function x(O){let D=O.isScene===!0?O.background:null;if(D&&D.isTexture){const w=O.backgroundBlurriness>0;D=e.get(D,w)}return D}function M(O){let D=!1;const w=x(O);w===null?y(f,p):w&&w.isColor&&(y(w,1),D=!0);const P=r.xr.getEnvironmentBlendMode();P==="additive"?i.buffers.color.setClear(0,0,0,1,c):P==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,c),(r.autoClear||D)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function R(O,D){const w=x(D);w&&(w.isCubeTexture||w.mapping===gu)?(h===void 0&&(h=new Gi(new fl(1,1,1),new Rn({name:"BackgroundCubeMaterial",uniforms:Xr(ea.backgroundCube.uniforms),vertexShader:ea.backgroundCube.vertexShader,fragmentShader:ea.backgroundCube.fragmentShader,side:ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(P,N,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=w,h.material.uniforms.backgroundBlurriness.value=D.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=D.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(mA.makeRotationFromEuler(D.backgroundRotation)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(zx),h.material.toneMapped=Dt.getTransfer(w.colorSpace)!==Gt,(_!==w||v!==w.version||g!==r.toneMapping)&&(h.material.needsUpdate=!0,_=w,v=w.version,g=r.toneMapping),h.layers.enableAll(),O.unshift(h,h.geometry,h.material,0,0,null)):w&&w.isTexture&&(m===void 0&&(m=new Gi(new xu(2,2),new Rn({name:"BackgroundMaterial",uniforms:Xr(ea.background.uniforms),vertexShader:ea.background.vertexShader,fragmentShader:ea.background.fragmentShader,side:Vs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),m.geometry.deleteAttribute("normal"),Object.defineProperty(m.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(m)),m.material.uniforms.t2D.value=w,m.material.uniforms.backgroundIntensity.value=D.backgroundIntensity,m.material.toneMapped=Dt.getTransfer(w.colorSpace)!==Gt,w.matrixAutoUpdate===!0&&w.updateMatrix(),m.material.uniforms.uvTransform.value.copy(w.matrix),(_!==w||v!==w.version||g!==r.toneMapping)&&(m.material.needsUpdate=!0,_=w,v=w.version,g=r.toneMapping),m.layers.enableAll(),O.unshift(m,m.geometry,m.material,0,0,null))}function y(O,D){O.getRGB(Wc,Px(r)),i.buffers.color.setClear(Wc.r,Wc.g,Wc.b,D,c)}function S(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),m!==void 0&&(m.geometry.dispose(),m.material.dispose(),m=void 0)}return{getClearColor:function(){return f},setClearColor:function(O,D=1){f.set(O),p=D,y(f,p)},getClearAlpha:function(){return p},setClearAlpha:function(O){p=O,y(f,p)},render:M,addToRenderList:R,dispose:S}}function _A(r,e){const i=r.getParameter(r.MAX_VERTEX_ATTRIBS),s={},l=g(null);let c=l,f=!1;function p(X,Q,se,k,W){let B=!1;const H=v(X,k,se,Q);c!==H&&(c=H,h(c.object)),B=x(X,k,se,W),B&&M(X,k,se,W),W!==null&&e.update(W,r.ELEMENT_ARRAY_BUFFER),(B||f)&&(f=!1,w(X,Q,se,k),W!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function m(){return r.createVertexArray()}function h(X){return r.bindVertexArray(X)}function _(X){return r.deleteVertexArray(X)}function v(X,Q,se,k){const W=k.wireframe===!0;let B=s[Q.id];B===void 0&&(B={},s[Q.id]=B);const H=X.isInstancedMesh===!0?X.id:0;let le=B[H];le===void 0&&(le={},B[H]=le);let te=le[se.id];te===void 0&&(te={},le[se.id]=te);let ie=te[W];return ie===void 0&&(ie=g(m()),te[W]=ie),ie}function g(X){const Q=[],se=[],k=[];for(let W=0;W<i;W++)Q[W]=0,se[W]=0,k[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:Q,enabledAttributes:se,attributeDivisors:k,object:X,attributes:{},index:null}}function x(X,Q,se,k){const W=c.attributes,B=Q.attributes;let H=0;const le=se.getAttributes();for(const te in le)if(le[te].location>=0){const U=W[te];let J=B[te];if(J===void 0&&(te==="instanceMatrix"&&X.instanceMatrix&&(J=X.instanceMatrix),te==="instanceColor"&&X.instanceColor&&(J=X.instanceColor)),U===void 0||U.attribute!==J||J&&U.data!==J.data)return!0;H++}return c.attributesNum!==H||c.index!==k}function M(X,Q,se,k){const W={},B=Q.attributes;let H=0;const le=se.getAttributes();for(const te in le)if(le[te].location>=0){let U=B[te];U===void 0&&(te==="instanceMatrix"&&X.instanceMatrix&&(U=X.instanceMatrix),te==="instanceColor"&&X.instanceColor&&(U=X.instanceColor));const J={};J.attribute=U,U&&U.data&&(J.data=U.data),W[te]=J,H++}c.attributes=W,c.attributesNum=H,c.index=k}function R(){const X=c.newAttributes;for(let Q=0,se=X.length;Q<se;Q++)X[Q]=0}function y(X){S(X,0)}function S(X,Q){const se=c.newAttributes,k=c.enabledAttributes,W=c.attributeDivisors;se[X]=1,k[X]===0&&(r.enableVertexAttribArray(X),k[X]=1),W[X]!==Q&&(r.vertexAttribDivisor(X,Q),W[X]=Q)}function O(){const X=c.newAttributes,Q=c.enabledAttributes;for(let se=0,k=Q.length;se<k;se++)Q[se]!==X[se]&&(r.disableVertexAttribArray(se),Q[se]=0)}function D(X,Q,se,k,W,B,H){H===!0?r.vertexAttribIPointer(X,Q,se,W,B):r.vertexAttribPointer(X,Q,se,k,W,B)}function w(X,Q,se,k){R();const W=k.attributes,B=se.getAttributes(),H=Q.defaultAttributeValues;for(const le in B){const te=B[le];if(te.location>=0){let ie=W[le];if(ie===void 0&&(le==="instanceMatrix"&&X.instanceMatrix&&(ie=X.instanceMatrix),le==="instanceColor"&&X.instanceColor&&(ie=X.instanceColor)),ie!==void 0){const U=ie.normalized,J=ie.itemSize,he=e.get(ie);if(he===void 0)continue;const be=he.buffer,Re=he.type,Oe=he.bytesPerElement,ne=Re===r.INT||Re===r.UNSIGNED_INT||ie.gpuType===yp;if(ie.isInterleavedBufferAttribute){const ve=ie.data,Ce=ve.stride,nt=ie.offset;if(ve.isInstancedInterleavedBuffer){for(let Se=0;Se<te.locationSize;Se++)S(te.location+Se,ve.meshPerAttribute);X.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ve.meshPerAttribute*ve.count)}else for(let Se=0;Se<te.locationSize;Se++)y(te.location+Se);r.bindBuffer(r.ARRAY_BUFFER,be);for(let Se=0;Se<te.locationSize;Se++)D(te.location+Se,J/te.locationSize,Re,U,Ce*Oe,(nt+J/te.locationSize*Se)*Oe,ne)}else{if(ie.isInstancedBufferAttribute){for(let ve=0;ve<te.locationSize;ve++)S(te.location+ve,ie.meshPerAttribute);X.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let ve=0;ve<te.locationSize;ve++)y(te.location+ve);r.bindBuffer(r.ARRAY_BUFFER,be);for(let ve=0;ve<te.locationSize;ve++)D(te.location+ve,J/te.locationSize,Re,U,J*Oe,J/te.locationSize*ve*Oe,ne)}}else if(H!==void 0){const U=H[le];if(U!==void 0)switch(U.length){case 2:r.vertexAttrib2fv(te.location,U);break;case 3:r.vertexAttrib3fv(te.location,U);break;case 4:r.vertexAttrib4fv(te.location,U);break;default:r.vertexAttrib1fv(te.location,U)}}}}O()}function P(){F();for(const X in s){const Q=s[X];for(const se in Q){const k=Q[se];for(const W in k){const B=k[W];for(const H in B)_(B[H].object),delete B[H];delete k[W]}}delete s[X]}}function N(X){if(s[X.id]===void 0)return;const Q=s[X.id];for(const se in Q){const k=Q[se];for(const W in k){const B=k[W];for(const H in B)_(B[H].object),delete B[H];delete k[W]}}delete s[X.id]}function I(X){for(const Q in s){const se=s[Q];for(const k in se){const W=se[k];if(W[X.id]===void 0)continue;const B=W[X.id];for(const H in B)_(B[H].object),delete B[H];delete W[X.id]}}}function E(X){for(const Q in s){const se=s[Q],k=X.isInstancedMesh===!0?X.id:0,W=se[k];if(W!==void 0){for(const B in W){const H=W[B];for(const le in H)_(H[le].object),delete H[le];delete W[B]}delete se[k],Object.keys(se).length===0&&delete s[Q]}}}function F(){G(),f=!0,c!==l&&(c=l,h(c.object))}function G(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:p,reset:F,resetDefaultState:G,dispose:P,releaseStatesOfGeometry:N,releaseStatesOfObject:E,releaseStatesOfProgram:I,initAttributes:R,enableAttribute:y,disableUnusedAttributes:O}}function vA(r,e,i){let s;function l(m){s=m}function c(m,h){r.drawArrays(s,m,h),i.update(h,s,1)}function f(m,h,_){_!==0&&(r.drawArraysInstanced(s,m,h,_),i.update(h,s,_))}function p(m,h,_){if(_===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(s,m,0,h,0,_);let g=0;for(let x=0;x<_;x++)g+=h[x];i.update(g,s,1)}this.setMode=l,this.render=c,this.renderInstances=f,this.renderMultiDraw=p}function xA(r,e,i,s){let l;function c(){if(l!==void 0)return l;if(e.has("EXT_texture_filter_anisotropic")===!0){const I=e.get("EXT_texture_filter_anisotropic");l=r.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else l=0;return l}function f(I){return!(I!==jn&&s.convert(I)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function p(I){const E=I===kn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(I!==Ni&&I!==ii&&!E&&s.convert(I)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE))}function m(I){if(I==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";I="mediump"}return I==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=i.precision!==void 0?i.precision:"highp";const _=m(h);_!==h&&(ft("WebGLRenderer:",h,"not supported, using",_,"instead."),h=_);const v=i.logarithmicDepthBuffer===!0,g=i.reversedDepthBuffer===!0&&e.has("EXT_clip_control");i.reversedDepthBuffer===!0&&g===!1&&ft("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");const x=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),M=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),R=r.getParameter(r.MAX_TEXTURE_SIZE),y=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),S=r.getParameter(r.MAX_VERTEX_ATTRIBS),O=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),D=r.getParameter(r.MAX_VARYING_VECTORS),w=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),P=r.getParameter(r.MAX_SAMPLES),N=r.getParameter(r.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:c,getMaxPrecision:m,textureFormatReadable:f,textureTypeReadable:p,precision:h,logarithmicDepthBuffer:v,reversedDepthBuffer:g,maxTextures:x,maxVertexTextures:M,maxTextureSize:R,maxCubemapSize:y,maxAttributes:S,maxVertexUniforms:O,maxVaryings:D,maxFragmentUniforms:w,maxSamples:P,samples:N}}function SA(r){const e=this;let i=null,s=0,l=!1,c=!1;const f=new $i,p=new pt,m={value:null,needsUpdate:!1};this.uniform=m,this.numPlanes=0,this.numIntersection=0,this.init=function(v,g){const x=v.length!==0||g||s!==0||l;return l=g,s=v.length,x},this.beginShadows=function(){c=!0,_(null)},this.endShadows=function(){c=!1},this.setGlobalState=function(v,g){i=_(v,g,0)},this.setState=function(v,g,x){const M=v.clippingPlanes,R=v.clipIntersection,y=v.clipShadows,S=r.get(v);if(!l||M===null||M.length===0||c&&!y)c?_(null):h();else{const O=c?0:s,D=O*4;let w=S.clippingState||null;m.value=w,w=_(M,g,D,x);for(let P=0;P!==D;++P)w[P]=i[P];S.clippingState=w,this.numIntersection=R?this.numPlanes:0,this.numPlanes+=O}};function h(){m.value!==i&&(m.value=i,m.needsUpdate=s>0),e.numPlanes=s,e.numIntersection=0}function _(v,g,x,M){const R=v!==null?v.length:0;let y=null;if(R!==0){if(y=m.value,M!==!0||y===null){const S=x+R*4,O=g.matrixWorldInverse;p.getNormalMatrix(O),(y===null||y.length<S)&&(y=new Float32Array(S));for(let D=0,w=x;D!==R;++D,w+=4)f.copy(v[D]).applyMatrix4(O,p),f.normal.toArray(y,w),y[w+3]=f.constant}m.value=y,m.needsUpdate=!0}return e.numPlanes=R,e.numIntersection=0,y}}const Hr=4,yA=6,MA=20,bA=256,Ko=new Op,pv=new Lt;let sh=null,rh=0,oh=0,lh=!1;const EA=new ae,Is=new ae;class mv{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,i=0,s=.1,l=100,c={}){const{size:f=256,position:p=EA}=c;sh=this._renderer.getRenderTarget(),rh=this._renderer.getActiveCubeFace(),oh=this._renderer.getActiveMipmapLevel(),lh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(f);const m=this._allocateTargets();return m.depthBuffer=!0,this._sceneToCubeUV(e,s,l,m,p),i>0&&this._blur(m,0,0,i),this._applyPMREM(m),this._cleanup(m),m}fromEquirectangular(e,i=null){return this._fromTexture(e,i)}fromCubemap(e,i=null){return this._fromTexture(e,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vv(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_v(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(sh,rh,oh),this._renderer.xr.enabled=lh,e.scissorTest=!1,Fr(e,0,0,e.width,e.height)}_fromTexture(e,i){e.mapping===Gs||e.mapping===Gr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),sh=this._renderer.getRenderTarget(),rh=this._renderer.getActiveCubeFace(),oh=this._renderer.getActiveMipmapLevel(),lh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const s=i||this._allocateTargets();return this._textureToCubeUV(e,s),this._applyPMREM(s),this._cleanup(s),s}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),i=4*this._cubeSize,s={magFilter:Un,minFilter:Un,generateMipmaps:!1,type:kn,format:jn,colorSpace:lu,depthBuffer:!1},l=gv(e,i,s);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==i){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=gv(e,i,s);const{_lodMax:c}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=TA(c)),this._blurMaterial=RA(c,e,i),this._ggxMaterial=AA(c,e,i)}return l}_compileMaterial(e){const i=new Gi(new _i,e);this._renderer.compile(i,Ko)}_sceneToCubeUV(e,i,s,l,c){const m=new Ci(90,1,i,s),h=[1,-1,1,1,1,1],_=[1,1,1,-1,-1,-1],v=this._renderer,g=v.autoClear,x=v.toneMapping;v.getClearColor(pv),v.toneMapping=aa,v.autoClear=!1,v.state.buffers.depth.getReversed()&&(v.setRenderTarget(l),v.clearDepth(),v.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Gi(new fl,new Lp({name:"PMREM.Background",side:ai,depthWrite:!1,depthTest:!1})));const R=this._backgroundBox,y=R.material;let S=!1;const O=e.background;O?O.isColor&&(y.color.copy(O),e.background=null,S=!0):(y.color.copy(pv),S=!0);for(let D=0;D<6;D++){const w=D%3;w===0?(m.up.set(0,h[D],0),m.position.set(c.x,c.y,c.z),m.lookAt(c.x+_[D],c.y,c.z)):w===1?(m.up.set(0,0,h[D]),m.position.set(c.x,c.y,c.z),m.lookAt(c.x,c.y+_[D],c.z)):(m.up.set(0,h[D],0),m.position.set(c.x,c.y,c.z),m.lookAt(c.x,c.y,c.z+_[D]));const P=this._cubeSize;Fr(l,w*P,D>2?P:0,P,P),v.setRenderTarget(l),S&&v.render(R,m),v.render(e,m)}v.toneMapping=x,v.autoClear=g,e.background=O}_textureToCubeUV(e,i){const s=this._renderer,l=e.mapping===Gs||e.mapping===Gr;l?(this._cubemapMaterial===null&&(this._cubemapMaterial=vv()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=_v());const c=l?this._cubemapMaterial:this._equirectMaterial,f=this._lodMeshes[0];f.material=c;const p=c.uniforms;p.envMap.value=e;const m=this._cubeSize;Fr(i,0,0,3*m,2*m),s.setRenderTarget(i),s.render(f,Ko)}_applyPMREM(e){const i=this._renderer,s=i.autoClear;i.autoClear=!1;const l=this._lodMeshes.length;for(let c=1;c<l;c++)this._applyGGXFilter(e,c-1,c);i.autoClear=s}_applyGGXFilter(e,i,s){const l=this._renderer,c=this._pingPongRenderTarget,f=this._ggxMaterial,p=this._lodMeshes[s];p.material=f;const m=f.uniforms,h=s/(this._lodMeshes.length-1),_=i/(this._lodMeshes.length-1),v=Math.sqrt(h*h-_*_),g=h*1.25,x=v*g,{_lodMax:M}=this,R=this._sizeLods[s],y=3*R*(s>M-Hr?s-M+Hr:0),S=4*(this._cubeSize-R);m.envMap.value=e.texture,m.roughness.value=x,m.mipInt.value=M-i,Fr(c,y,S,3*R,2*R),l.setRenderTarget(c),l.render(p,Ko),m.envMap.value=c.texture,m.roughness.value=0,m.mipInt.value=M-s,Fr(e,y,S,3*R,2*R),l.setRenderTarget(e),l.render(p,Ko)}_blur(e,i,s,l){const c=this._pingPongRenderTarget,f=Math.min(l,Math.PI)/Math.SQRT2;this._blurPass(e,c,i,s,f),this._blurPass(c,e,s,s,f)}_blurPass(e,i,s,l,c){const f=this._renderer,p=this._blurMaterial,m=this._lodMeshes[l];m.material=p;const h=p.uniforms;h.envMap.value=e.texture,h.sigma.value=c,h.mipInt.value=this._lodMax-s;const _=this._sizeLods[l],v=3*_*(l>this._lodMax-Hr?l-this._lodMax+Hr:0),g=4*(this._cubeSize-_);Fr(i,v,g,3*_,2*_),f.setRenderTarget(i),f.render(m,Ko)}}function TA(r){const e=[],i=[];let s=r;const l=r-Hr+1+yA;for(let c=0;c<l;c++){const f=Math.pow(2,s);e.push(f);const p=1/(f-2),m=-p,h=1+p,_=[m,m,h,m,h,h,m,m,h,h,m,h],v=6,g=6,x=3,M=new Float32Array(x*g*v),R=new Float32Array(x*g*v);for(let S=0;S<v;S++){const O=S%3*2/3-1,D=S>2?0:-1,w=[O,D,0,O+2/3,D,0,O+2/3,D+1,0,O,D,0,O+2/3,D+1,0,O,D+1,0];M.set(w,x*g*S);for(let P=0;P<g;P++){const N=_[P*2]*2-1,I=_[P*2+1]*2-1;S===0?Is.set(1,I,N):S===1?Is.set(-N,1,-I):S===2?Is.set(-N,I,1):S===3?Is.set(-1,I,-N):S===4?Is.set(-N,-1,I):Is.set(N,I,-1),Is.toArray(R,(S*g+P)*x)}}const y=new _i;y.setAttribute("position",new Vi(M,x)),y.setAttribute("outputDirection",new Vi(R,x)),i.push(new Gi(y,null)),s>Hr&&s--}return{lodMeshes:i,sizeLods:e}}function gv(r,e,i){const s=new On(r,e,i);return s.texture.mapping=gu,s.texture.name="PMREM.cubeUv",s.scissorTest=!0,s}function Fr(r,e,i,s,l){r.viewport.set(e,i,s,l),r.scissor.set(e,i,s,l)}function AA(r,e,i){return new Rn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:bA,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/i,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Su(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:ia,depthTest:!1,depthWrite:!1})}function RA(r,e,i){return new Rn({name:"SphericalGaussianBlur",defines:{SAMPLES:MA,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/i,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Su(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:ia,depthTest:!1,depthWrite:!1})}function _v(){return new Rn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Su(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ia,depthTest:!1,depthWrite:!1})}function vv(){return new Rn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Su(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ia,depthTest:!1,depthWrite:!1})}function Su(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}class Hx extends On{constructor(e=1,i={}){super(e,e,i),this.isWebGLCubeRenderTarget=!0;const s={width:e,height:e,depth:1},l=[s,s,s,s,s,s];this.texture=new Ux(l),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const s={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},l=new fl(5,5,5),c=new Rn({name:"CubemapFromEquirect",uniforms:Xr(s.uniforms),vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,side:ai,blending:ia});c.uniforms.tEquirect.value=i;const f=new Gi(l,c),p=i.minFilter;return i.minFilter===zs&&(i.minFilter=Un),new CE(1,10,this).update(e,f),i.minFilter=p,f.geometry.dispose(),f.material.dispose(),this}clear(e,i=!0,s=!0,l=!0){const c=e.getRenderTarget();for(let f=0;f<6;f++)e.setRenderTarget(this,f),e.clear(i,s,l);e.setRenderTarget(c)}}function wA(r){let e=new WeakMap,i=new WeakMap,s=null;function l(g,x=!1){return g==null?null:x?f(g):c(g)}function c(g){if(g&&g.isTexture){const x=g.mapping;if(x===Pd||x===Id)if(e.has(g)){const M=e.get(g).texture;return p(M,g.mapping)}else{const M=g.image;if(M&&M.height>0){const R=new Hx(M.height);return R.fromEquirectangularTexture(r,g),e.set(g,R),g.addEventListener("dispose",h),p(R.texture,g.mapping)}else return null}}return g}function f(g){if(g&&g.isTexture){const x=g.mapping,M=x===Pd||x===Id,R=x===Gs||x===Gr;if(M||R){let y=i.get(g);const S=y!==void 0?y.texture.pmremVersion:0;if(g.isRenderTargetTexture&&g.pmremVersion!==S)return s===null&&(s=new mv(r)),y=M?s.fromEquirectangular(g,y):s.fromCubemap(g,y),y.texture.pmremVersion=g.pmremVersion,i.set(g,y),y.texture;if(y!==void 0)return y.texture;{const O=g.image;return M&&O&&O.height>0||R&&O&&m(O)?(s===null&&(s=new mv(r)),y=M?s.fromEquirectangular(g):s.fromCubemap(g),y.texture.pmremVersion=g.pmremVersion,i.set(g,y),g.addEventListener("dispose",_),y.texture):null}}}return g}function p(g,x){return x===Pd?g.mapping=Gs:x===Id&&(g.mapping=Gr),g}function m(g){let x=0;const M=6;for(let R=0;R<M;R++)g[R]!==void 0&&x++;return x===M}function h(g){const x=g.target;x.removeEventListener("dispose",h);const M=e.get(x);M!==void 0&&(e.delete(x),M.dispose())}function _(g){const x=g.target;x.removeEventListener("dispose",_);const M=i.get(x);M!==void 0&&(i.delete(x),M.dispose())}function v(){e=new WeakMap,i=new WeakMap,s!==null&&(s.dispose(),s=null)}return{get:l,dispose:v}}function CA(r){const e={};function i(s){if(e[s]!==void 0)return e[s];const l=r.getExtension(s);return e[s]=l,l}return{has:function(s){return i(s)!==null},init:function(){i("EXT_color_buffer_float"),i("WEBGL_clip_cull_distance"),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture"),i("WEBGL_render_shared_exponent")},get:function(s){const l=i(s);return l===null&&kr("WebGLRenderer: "+s+" extension not supported."),l}}}function NA(r,e,i,s){const l={},c=new WeakMap;function f(v){const g=v.target;g.index!==null&&e.remove(g.index);for(const M in g.attributes)e.remove(g.attributes[M]);g.removeEventListener("dispose",f),delete l[g.id];const x=c.get(g);x&&(e.remove(x),c.delete(g)),s.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,i.memory.geometries--}function p(v,g){return l[g.id]===!0||(g.addEventListener("dispose",f),l[g.id]=!0,i.memory.geometries++),g}function m(v){const g=v.attributes;for(const x in g)e.update(g[x],r.ARRAY_BUFFER)}function h(v){const g=[],x=v.index,M=v.attributes.position;let R=0;if(M===void 0)return;if(x!==null){const O=x.array;R=x.version;for(let D=0,w=O.length;D<w;D+=3){const P=O[D+0],N=O[D+1],I=O[D+2];g.push(P,N,N,I,I,P)}}else{const O=M.array;R=M.version;for(let D=0,w=O.length/3-1;D<w;D+=3){const P=D+0,N=D+1,I=D+2;g.push(P,N,N,I,I,P)}}const y=new(M.count>=65535?Nx:Cx)(g,1);y.version=R;const S=c.get(v);S&&e.remove(S),c.set(v,y)}function _(v){const g=c.get(v);if(g){const x=v.index;x!==null&&g.version<x.version&&h(v)}else h(v);return c.get(v)}return{get:p,update:m,getWireframeAttribute:_}}function DA(r,e,i){let s;function l(v){s=v}let c,f;function p(v){c=v.type,f=v.bytesPerElement}function m(v,g){r.drawElements(s,g,c,v*f),i.update(g,s,1)}function h(v,g,x){x!==0&&(r.drawElementsInstanced(s,g,c,v*f,x),i.update(g,s,x))}function _(v,g,x){if(x===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(s,g,0,c,v,0,x);let R=0;for(let y=0;y<x;y++)R+=g[y];i.update(R,s,1)}this.setMode=l,this.setIndex=p,this.render=m,this.renderInstances=h,this.renderMultiDraw=_}function LA(r){const e={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function s(c,f,p){switch(i.calls++,f){case r.TRIANGLES:i.triangles+=p*(c/3);break;case r.LINES:i.lines+=p*(c/2);break;case r.LINE_STRIP:i.lines+=p*(c-1);break;case r.LINE_LOOP:i.lines+=p*c;break;case r.POINTS:i.points+=p*c;break;default:zt("WebGLInfo: Unknown draw mode:",f);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:e,render:i,programs:null,autoReset:!0,reset:l,update:s}}function UA(r,e,i){const s=new WeakMap,l=new on;function c(f,p,m){const h=f.morphTargetInfluences,_=p.morphAttributes.position||p.morphAttributes.normal||p.morphAttributes.color,v=_!==void 0?_.length:0;let g=s.get(p);if(g===void 0||g.count!==v){let G=function(){E.dispose(),s.delete(p),p.removeEventListener("dispose",G)};var x=G;g!==void 0&&g.texture.dispose();const M=p.morphAttributes.position!==void 0,R=p.morphAttributes.normal!==void 0,y=p.morphAttributes.color!==void 0,S=p.morphAttributes.position||[],O=p.morphAttributes.normal||[],D=p.morphAttributes.color||[];let w=0;M===!0&&(w=1),R===!0&&(w=2),y===!0&&(w=3);let P=p.attributes.position.count*w,N=1;P>e.maxTextureSize&&(N=Math.ceil(P/e.maxTextureSize),P=e.maxTextureSize);const I=new Float32Array(P*N*4*v),E=new Ax(I,P,N,v);E.type=ii,E.needsUpdate=!0;const F=w*4;for(let X=0;X<v;X++){const Q=S[X],se=O[X],k=D[X],W=P*N*4*X;for(let B=0;B<Q.count;B++){const H=B*F;M===!0&&(l.fromBufferAttribute(Q,B),I[W+H+0]=l.x,I[W+H+1]=l.y,I[W+H+2]=l.z,I[W+H+3]=0),R===!0&&(l.fromBufferAttribute(se,B),I[W+H+4]=l.x,I[W+H+5]=l.y,I[W+H+6]=l.z,I[W+H+7]=0),y===!0&&(l.fromBufferAttribute(k,B),I[W+H+8]=l.x,I[W+H+9]=l.y,I[W+H+10]=l.z,I[W+H+11]=k.itemSize===4?l.w:1)}}g={count:v,texture:E,size:new st(P,N)},s.set(p,g),p.addEventListener("dispose",G)}if(f.isInstancedMesh===!0&&f.morphTexture!==null)m.getUniforms().setValue(r,"morphTexture",f.morphTexture,i);else{let M=0;for(let y=0;y<h.length;y++)M+=h[y];const R=p.morphTargetsRelative?1:1-M;m.getUniforms().setValue(r,"morphTargetBaseInfluence",R),m.getUniforms().setValue(r,"morphTargetInfluences",h)}m.getUniforms().setValue(r,"morphTargetsTexture",g.texture,i),m.getUniforms().setValue(r,"morphTargetsTextureSize",g.size)}return{update:c}}function OA(r,e,i,s,l){let c=new WeakMap;function f(h){const _=l.render.frame,v=h.geometry,g=e.get(h,v);if(c.get(g)!==_&&(e.update(g),c.set(g,_)),h.isInstancedMesh&&(h.hasEventListener("dispose",m)===!1&&h.addEventListener("dispose",m),c.get(h)!==_&&(i.update(h.instanceMatrix,r.ARRAY_BUFFER),h.instanceColor!==null&&i.update(h.instanceColor,r.ARRAY_BUFFER),c.set(h,_))),h.isSkinnedMesh){const x=h.skeleton;c.get(x)!==_&&(x.update(),c.set(x,_))}return g}function p(){c=new WeakMap}function m(h){const _=h.target;_.removeEventListener("dispose",m),s.releaseStatesOfObject(_),i.remove(_.instanceMatrix),_.instanceColor!==null&&i.remove(_.instanceColor)}return{update:f,dispose:p}}const PA={[pp]:"LINEAR_TONE_MAPPING",[mp]:"REINHARD_TONE_MAPPING",[gp]:"CINEON_TONE_MAPPING",[_p]:"ACES_FILMIC_TONE_MAPPING",[xp]:"AGX_TONE_MAPPING",[Sp]:"NEUTRAL_TONE_MAPPING",[vp]:"CUSTOM_TONE_MAPPING"};function IA(r,e,i,s,l,c){const f=new On(e,i,{type:r,depthBuffer:l,stencilBuffer:c,samples:s?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let p=null,m=null;const h=new _i;h.setAttribute("position",new Hn([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Hn([0,2,0,0,2,0],2));const _=new Ix({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),v=new Gi(h,_),g=new Op(-1,1,1,-1,0,1);let x=null,M=null,R=!1,y,S=null,O=[],D=!1;this.setSize=function(w,P){f.setSize(w,P),p!==null&&p.setSize(w,P),m!==null&&m.setSize(w,P);for(let N=0;N<O.length;N++){const I=O[N];I.setSize&&I.setSize(w,P)}},this.setEffects=function(w){O=w,D=O.length>0&&O[0].isRenderPass===!0;const P=f.width,N=f.height;O.length>0&&p===null&&(p=new On(P,N,{type:kn,depthBuffer:!1,stencilBuffer:!1}),m=new On(P,N,{type:kn,depthBuffer:!1,stencilBuffer:!1}));for(let I=0;I<O.length;I++){const E=O[I];E.setSize&&E.setSize(P,N)}},this.begin=function(w,P){if(R||w.toneMapping===aa&&O.length===0)return!1;if(S=P,P!==null){const N=P.width,I=P.height;(f.width!==N||f.height!==I)&&this.setSize(N,I)}return D===!1&&w.setRenderTarget(f),y=w.toneMapping,w.toneMapping=aa,!0},this.hasRenderPass=function(){return D},this.end=function(w,P){w.toneMapping=y,R=!0;let N=f,I=p;for(let E=0;E<O.length;E++){const F=O[E];F.enabled!==!1&&(F.render(w,I,N,P),F.needsSwap!==!1&&(N=I,I=I===p?m:p))}if(x!==w.outputColorSpace||M!==w.toneMapping){x=w.outputColorSpace,M=w.toneMapping,_.defines={},Dt.getTransfer(x)===Gt&&(_.defines.SRGB_TRANSFER="");const E=PA[M];E&&(_.defines[E]=""),_.needsUpdate=!0}_.uniforms.tDiffuse.value=N.texture,w.setRenderTarget(S),w.render(v,g),S=null,R=!1},this.isCompositing=function(){return R},this.dispose=function(){f.dispose(),p!==null&&p.dispose(),m!==null&&m.dispose(),h.dispose(),_.dispose()}}const kx=new Kn,cp=new ol(1,1),Vx=new Ax,Gx=new Kb,Xx=new Ux,xv=[],Sv=[],yv=new Float32Array(16),Mv=new Float32Array(9),bv=new Float32Array(4);function Kr(r,e,i){const s=r[0];if(s<=0||s>0)return r;const l=e*i;let c=xv[l];if(c===void 0&&(c=new Float32Array(l),xv[l]=c),e!==0){s.toArray(c,0);for(let f=1,p=0;f!==e;++f)p+=i,r[f].toArray(c,p)}return c}function Mn(r,e){if(r.length!==e.length)return!1;for(let i=0,s=r.length;i<s;i++)if(r[i]!==e[i])return!1;return!0}function bn(r,e){for(let i=0,s=e.length;i<s;i++)r[i]=e[i]}function yu(r,e){let i=Sv[e];i===void 0&&(i=new Int32Array(e),Sv[e]=i);for(let s=0;s!==e;++s)i[s]=r.allocateTextureUnit();return i}function FA(r,e){const i=this.cache;i[0]!==e&&(r.uniform1f(this.addr,e),i[0]=e)}function BA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(Mn(i,e))return;r.uniform2fv(this.addr,e),bn(i,e)}}function zA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else if(e.r!==void 0)(i[0]!==e.r||i[1]!==e.g||i[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),i[0]=e.r,i[1]=e.g,i[2]=e.b);else{if(Mn(i,e))return;r.uniform3fv(this.addr,e),bn(i,e)}}function HA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(Mn(i,e))return;r.uniform4fv(this.addr,e),bn(i,e)}}function kA(r,e){const i=this.cache,s=e.elements;if(s===void 0){if(Mn(i,e))return;r.uniformMatrix2fv(this.addr,!1,e),bn(i,e)}else{if(Mn(i,s))return;bv.set(s),r.uniformMatrix2fv(this.addr,!1,bv),bn(i,s)}}function VA(r,e){const i=this.cache,s=e.elements;if(s===void 0){if(Mn(i,e))return;r.uniformMatrix3fv(this.addr,!1,e),bn(i,e)}else{if(Mn(i,s))return;Mv.set(s),r.uniformMatrix3fv(this.addr,!1,Mv),bn(i,s)}}function GA(r,e){const i=this.cache,s=e.elements;if(s===void 0){if(Mn(i,e))return;r.uniformMatrix4fv(this.addr,!1,e),bn(i,e)}else{if(Mn(i,s))return;yv.set(s),r.uniformMatrix4fv(this.addr,!1,yv),bn(i,s)}}function XA(r,e){const i=this.cache;i[0]!==e&&(r.uniform1i(this.addr,e),i[0]=e)}function WA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(Mn(i,e))return;r.uniform2iv(this.addr,e),bn(i,e)}}function qA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(Mn(i,e))return;r.uniform3iv(this.addr,e),bn(i,e)}}function YA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(Mn(i,e))return;r.uniform4iv(this.addr,e),bn(i,e)}}function jA(r,e){const i=this.cache;i[0]!==e&&(r.uniform1ui(this.addr,e),i[0]=e)}function KA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(Mn(i,e))return;r.uniform2uiv(this.addr,e),bn(i,e)}}function ZA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(Mn(i,e))return;r.uniform3uiv(this.addr,e),bn(i,e)}}function QA(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(Mn(i,e))return;r.uniform4uiv(this.addr,e),bn(i,e)}}function JA(r,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(r.uniform1i(this.addr,l),s[0]=l);let c;this.type===r.SAMPLER_2D_SHADOW?(cp.compareFunction=i.isReversedDepthBuffer()?wp:Rp,c=cp):c=kx,i.setTexture2D(e||c,l)}function $A(r,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(r.uniform1i(this.addr,l),s[0]=l),i.setTexture3D(e||Gx,l)}function eR(r,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(r.uniform1i(this.addr,l),s[0]=l),i.setTextureCube(e||Xx,l)}function tR(r,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(r.uniform1i(this.addr,l),s[0]=l),i.setTexture2DArray(e||Vx,l)}function nR(r){switch(r){case 5126:return FA;case 35664:return BA;case 35665:return zA;case 35666:return HA;case 35674:return kA;case 35675:return VA;case 35676:return GA;case 5124:case 35670:return XA;case 35667:case 35671:return WA;case 35668:case 35672:return qA;case 35669:case 35673:return YA;case 5125:return jA;case 36294:return KA;case 36295:return ZA;case 36296:return QA;case 35678:case 36198:case 36298:case 36306:case 35682:return JA;case 35679:case 36299:case 36307:return $A;case 35680:case 36300:case 36308:case 36293:return eR;case 36289:case 36303:case 36311:case 36292:return tR}}function iR(r,e){r.uniform1fv(this.addr,e)}function aR(r,e){const i=Kr(e,this.size,2);r.uniform2fv(this.addr,i)}function sR(r,e){const i=Kr(e,this.size,3);r.uniform3fv(this.addr,i)}function rR(r,e){const i=Kr(e,this.size,4);r.uniform4fv(this.addr,i)}function oR(r,e){const i=Kr(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,i)}function lR(r,e){const i=Kr(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,i)}function cR(r,e){const i=Kr(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,i)}function uR(r,e){r.uniform1iv(this.addr,e)}function fR(r,e){r.uniform2iv(this.addr,e)}function dR(r,e){r.uniform3iv(this.addr,e)}function hR(r,e){r.uniform4iv(this.addr,e)}function pR(r,e){r.uniform1uiv(this.addr,e)}function mR(r,e){r.uniform2uiv(this.addr,e)}function gR(r,e){r.uniform3uiv(this.addr,e)}function _R(r,e){r.uniform4uiv(this.addr,e)}function vR(r,e,i){const s=this.cache,l=e.length,c=yu(i,l);Mn(s,c)||(r.uniform1iv(this.addr,c),bn(s,c));let f;this.type===r.SAMPLER_2D_SHADOW?f=cp:f=kx;for(let p=0;p!==l;++p)i.setTexture2D(e[p]||f,c[p])}function xR(r,e,i){const s=this.cache,l=e.length,c=yu(i,l);Mn(s,c)||(r.uniform1iv(this.addr,c),bn(s,c));for(let f=0;f!==l;++f)i.setTexture3D(e[f]||Gx,c[f])}function SR(r,e,i){const s=this.cache,l=e.length,c=yu(i,l);Mn(s,c)||(r.uniform1iv(this.addr,c),bn(s,c));for(let f=0;f!==l;++f)i.setTextureCube(e[f]||Xx,c[f])}function yR(r,e,i){const s=this.cache,l=e.length,c=yu(i,l);Mn(s,c)||(r.uniform1iv(this.addr,c),bn(s,c));for(let f=0;f!==l;++f)i.setTexture2DArray(e[f]||Vx,c[f])}function MR(r){switch(r){case 5126:return iR;case 35664:return aR;case 35665:return sR;case 35666:return rR;case 35674:return oR;case 35675:return lR;case 35676:return cR;case 5124:case 35670:return uR;case 35667:case 35671:return fR;case 35668:case 35672:return dR;case 35669:case 35673:return hR;case 5125:return pR;case 36294:return mR;case 36295:return gR;case 36296:return _R;case 35678:case 36198:case 36298:case 36306:case 35682:return vR;case 35679:case 36299:case 36307:return xR;case 35680:case 36300:case 36308:case 36293:return SR;case 36289:case 36303:case 36311:case 36292:return yR}}class bR{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.setValue=nR(i.type)}}class ER{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.size=i.size,this.setValue=MR(i.type)}}class TR{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,i,s){const l=this.seq;for(let c=0,f=l.length;c!==f;++c){const p=l[c];p.setValue(e,i[p.id],s)}}}const ch=/(\w+)(\])?(\[|\.)?/g;function Ev(r,e){r.seq.push(e),r.map[e.id]=e}function AR(r,e,i){const s=r.name,l=s.length;for(ch.lastIndex=0;;){const c=ch.exec(s),f=ch.lastIndex;let p=c[1];const m=c[2]==="]",h=c[3];if(m&&(p=p|0),h===void 0||h==="["&&f+2===l){Ev(i,h===void 0?new bR(p,r,e):new ER(p,r,e));break}else{let v=i.map[p];v===void 0&&(v=new TR(p),Ev(i,v)),i=v}}}class au{constructor(e,i){this.seq=[],this.map={};const s=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let f=0;f<s;++f){const p=e.getActiveUniform(i,f),m=e.getUniformLocation(i,p.name);AR(p,m,this)}const l=[],c=[];for(const f of this.seq)f.type===e.SAMPLER_2D_SHADOW||f.type===e.SAMPLER_CUBE_SHADOW||f.type===e.SAMPLER_2D_ARRAY_SHADOW?l.push(f):c.push(f);l.length>0&&(this.seq=l.concat(c))}setValue(e,i,s,l){const c=this.map[i];c!==void 0&&c.setValue(e,s,l)}setOptional(e,i,s){const l=i[s];l!==void 0&&this.setValue(e,s,l)}static upload(e,i,s,l){for(let c=0,f=i.length;c!==f;++c){const p=i[c],m=s[p.id];m.needsUpdate!==!1&&p.setValue(e,m.value,l)}}static seqWithValue(e,i){const s=[];for(let l=0,c=e.length;l!==c;++l){const f=e[l];f.id in i&&s.push(f)}return s}}function Tv(r,e,i){const s=r.createShader(e);return r.shaderSource(s,i),r.compileShader(s),s}const RR=37297;let wR=0;function CR(r,e){const i=r.split(`
`),s=[],l=Math.max(e-6,0),c=Math.min(e+6,i.length);for(let f=l;f<c;f++){const p=f+1;s.push(`${p===e?">":" "} ${p}: ${i[f]}`)}return s.join(`
`)}const Av=new pt;function NR(r){Dt._getMatrix(Av,Dt.workingColorSpace,r);const e=`mat3( ${Av.elements.map(i=>i.toFixed(4))} )`;switch(Dt.getTransfer(r)){case cu:return[e,"LinearTransferOETF"];case Gt:return[e,"sRGBTransferOETF"];default:return ft("WebGLProgram: Unsupported color space: ",r),[e,"LinearTransferOETF"]}}function Rv(r,e,i){const s=r.getShaderParameter(e,r.COMPILE_STATUS),c=(r.getShaderInfoLog(e)||"").trim();if(s&&c==="")return"";const f=/ERROR: 0:(\d+)/.exec(c);if(f){const p=parseInt(f[1]);return i.toUpperCase()+`

`+c+`

`+CR(r.getShaderSource(e),p)}else return c}function DR(r,e){const i=NR(e);return[`vec4 ${r}( vec4 value ) {`,`	return ${i[1]}( vec4( value.rgb * ${i[0]}, value.a ) );`,"}"].join(`
`)}const LR={[pp]:"Linear",[mp]:"Reinhard",[gp]:"Cineon",[_p]:"ACESFilmic",[xp]:"AgX",[Sp]:"Neutral",[vp]:"Custom"};function UR(r,e){const i=LR[e];return i===void 0?(ft("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+r+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+r+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}const qc=new ae;function OR(){Dt.getLuminanceCoefficients(qc);const r=qc.x.toFixed(4),e=qc.y.toFixed(4),i=qc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${e}, ${i} );`,"	return dot( weights, rgb );","}"].join(`
`)}function PR(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter($o).join(`
`)}function IR(r){const e=[];for(const i in r){const s=r[i];s!==!1&&e.push("#define "+i+" "+s)}return e.join(`
`)}function FR(r,e){const i={},s=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let l=0;l<s;l++){const c=r.getActiveAttrib(e,l),f=c.name;let p=1;c.type===r.FLOAT_MAT2&&(p=2),c.type===r.FLOAT_MAT3&&(p=3),c.type===r.FLOAT_MAT4&&(p=4),i[f]={type:c.type,location:r.getAttribLocation(e,f),locationSize:p}}return i}function $o(r){return r!==""}function wv(r,e){const i=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Cv(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const BR=/^[ \t]*#include +<([\w\d./]+)>/gm;function up(r){return r.replace(BR,HR)}const zR=new Map;function HR(r,e){let i=Mt[e];if(i===void 0){const s=zR.get(e);if(s!==void 0)i=Mt[s],ft('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,s);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return up(i)}const kR=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Nv(r){return r.replace(kR,VR)}function VR(r,e,i,s){let l="";for(let c=parseInt(e);c<parseInt(i);c++)l+=s.replace(/\[\s*i\s*\]/g,"[ "+c+" ]").replace(/UNROLLED_LOOP_INDEX/g,c);return l}function Dv(r){let e=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const GR={[$c]:"SHADOWMAP_TYPE_PCF",[Qo]:"SHADOWMAP_TYPE_VSM"};function XR(r){return GR[r.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const WR={[Gs]:"ENVMAP_TYPE_CUBE",[Gr]:"ENVMAP_TYPE_CUBE",[gu]:"ENVMAP_TYPE_CUBE_UV"};function qR(r){return r.envMap===!1?"ENVMAP_TYPE_CUBE":WR[r.envMapMode]||"ENVMAP_TYPE_CUBE"}const YR={[Gr]:"ENVMAP_MODE_REFRACTION"};function jR(r){return r.envMap===!1?"ENVMAP_MODE_REFLECTION":YR[r.envMapMode]||"ENVMAP_MODE_REFLECTION"}const KR={[gx]:"ENVMAP_BLENDING_MULTIPLY",[fb]:"ENVMAP_BLENDING_MIX",[db]:"ENVMAP_BLENDING_ADD"};function ZR(r){return r.envMap===!1?"ENVMAP_BLENDING_NONE":KR[r.combine]||"ENVMAP_BLENDING_NONE"}function QR(r){const e=r.envMapCubeUVHeight;if(e===null)return null;const i=Math.log2(e)-2,s=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,i),112)),texelHeight:s,maxMip:i}}function JR(r,e,i,s){const l=r.getContext(),c=i.defines;let f=i.vertexShader,p=i.fragmentShader;const m=XR(i),h=qR(i),_=jR(i),v=ZR(i),g=QR(i),x=PR(i),M=IR(c),R=l.createProgram();let y,S,O=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(y=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M].filter($o).join(`
`),y.length>0&&(y+=`
`),S=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M].filter($o).join(`
`),S.length>0&&(S+=`
`)):(y=[Dv(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M,i.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",i.batching?"#define USE_BATCHING":"",i.batchingColor?"#define USE_BATCHING_COLOR":"",i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.instancingMorph?"#define USE_INSTANCING_MORPH":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+_:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexNormals?"#define HAS_NORMAL":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter($o).join(`
`),S=[Dv(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+h:"",i.envMap?"#define "+_:"",i.envMap?"#define "+v:"",g?"#define CUBEUV_TEXEL_WIDTH "+g.texelWidth:"",g?"#define CUBEUV_TEXEL_HEIGHT "+g.texelHeight:"",g?"#define CUBEUV_MAX_MIP "+g.maxMip+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.dispersion?"#define USE_DISPERSION":"",i.retroreflection?"#define USE_RETROREFLECTION":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor?"#define USE_COLOR":"",i.vertexAlphas||i.batchingColor?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==aa?"#define TONE_MAPPING":"",i.toneMapping!==aa?Mt.tonemapping_pars_fragment:"",i.toneMapping!==aa?UR("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",Mt.colorspace_pars_fragment,DR("linearToOutputTexel",i.outputColorSpace),OR(),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter($o).join(`
`)),f=up(f),f=wv(f,i),f=Cv(f,i),p=up(p),p=wv(p,i),p=Cv(p,i),f=Nv(f),p=Nv(p),i.isRawShaderMaterial!==!0&&(O=`#version 300 es
`,y=[x,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,S=["#define varying in",i.glslVersion===z_?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===z_?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+S);const D=O+y+f,w=O+S+p,P=Tv(l,l.VERTEX_SHADER,D),N=Tv(l,l.FRAGMENT_SHADER,w);l.attachShader(R,P),l.attachShader(R,N),i.index0AttributeName!==void 0?l.bindAttribLocation(R,0,i.index0AttributeName):i.hasPositionAttribute===!0&&l.bindAttribLocation(R,0,"position"),l.linkProgram(R);function I(X){if(r.debug.checkShaderErrors){const Q=l.getProgramInfoLog(R)||"",se=l.getShaderInfoLog(P)||"",k=l.getShaderInfoLog(N)||"",W=Q.trim(),B=se.trim(),H=k.trim();let le=!0,te=!0;if(l.getProgramParameter(R,l.LINK_STATUS)===!1)if(le=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(l,R,P,N);else{const ie=Rv(l,P,"vertex"),U=Rv(l,N,"fragment");zt("WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(R,l.VALIDATE_STATUS)+`

Material Name: `+X.name+`
Material Type: `+X.type+`

Program Info Log: `+W+`
`+ie+`
`+U)}else W!==""?ft("WebGLProgram: Program Info Log:",W):(B===""||H==="")&&(te=!1);te&&(X.diagnostics={runnable:le,programLog:W,vertexShader:{log:B,prefix:y},fragmentShader:{log:H,prefix:S}})}l.deleteShader(P),l.deleteShader(N),E=new au(l,R),F=FR(l,R)}let E;this.getUniforms=function(){return E===void 0&&I(this),E};let F;this.getAttributes=function(){return F===void 0&&I(this),F};let G=i.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return G===!1&&(G=l.getProgramParameter(R,RR)),G},this.destroy=function(){s.releaseStatesOfProgram(this),l.deleteProgram(R),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=wR++,this.cacheKey=e,this.usedTimes=1,this.program=R,this.vertexShader=P,this.fragmentShader=N,this}let $R=0;class e2{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,i,s){const l=this._getShaderCacheForMaterial(e);return l.has(i)===!1&&(l.add(i),i.usedTimes++),l.has(s)===!1&&(l.add(s),s.usedTimes++),this}remove(e){const i=this.materialCache.get(e);for(const s of i)s.usedTimes--,s.usedTimes===0&&this.shaderCache.delete(s.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const i=this.materialCache;let s=i.get(e);return s===void 0&&(s=new Set,i.set(e,s)),s}_getShaderStage(e){const i=this.shaderCache;let s=i.get(e);return s===void 0&&(s=new t2(e),i.set(e,s)),s}}class t2{constructor(e){this.id=$R++,this.code=e,this.usedTimes=0}}function n2(r){return r===Xs||r===ru||r===ou}function i2(r,e,i,s,l,c){const f=new Rx,p=new e2,m=new Set,h=[],_=new Map,v=s.logarithmicDepthBuffer;let g=s.precision;const x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(E){return m.add(E),E===0?"uv":`uv${E}`}function R(E,F,G,X,Q,se){const k=X.fog,W=Q.geometry,B=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?X.environment:null,H=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap,le=e.get(E.envMap||B,H),te=le&&le.mapping===gu?le.image.height:null,ie=x[E.type];E.precision!==null&&(g=s.getMaxPrecision(E.precision),g!==E.precision&&ft("WebGLProgram.getParameters:",E.precision,"not supported, using",g,"instead."));const U=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,J=U!==void 0?U.length:0;let he=0;W.morphAttributes.position!==void 0&&(he=1),W.morphAttributes.normal!==void 0&&(he=2),W.morphAttributes.color!==void 0&&(he=3);let be,Re,Oe,ne;if(ie){const Vt=ea[ie];be=Vt.vertexShader,Re=Vt.fragmentShader}else{be=E.vertexShader,Re=E.fragmentShader;const Vt=p.getVertexShaderStage(E),Ut=p.getFragmentShaderStage(E);p.update(E,Vt,Ut),Oe=Vt.id,ne=Ut.id}const ve=r.getRenderTarget(),Ce=r.state.buffers.depth.getReversed(),nt=Q.isInstancedMesh===!0,Se=Q.isBatchedMesh===!0,Ge=!!E.map,_t=!!E.matcap,Je=!!le,rt=!!E.aoMap,xt=!!E.lightMap,lt=!!E.bumpMap&&E.wireframe===!1,ot=!!E.normalMap,Pt=!!E.displacementMap,Zt=!!E.emissiveMap,ze=!!E.metalnessMap,dt=!!E.roughnessMap,q=E.anisotropy>0,Et=E.clearcoat>0,wt=E.dispersion>0,z=E.retroreflectivity>0,T=E.iridescence>0,$=E.sheen>0,ce=E.transmission>0,me=q&&!!E.anisotropyMap,we=Et&&!!E.clearcoatMap,Le=Et&&!!E.clearcoatNormalMap,ge=Et&&!!E.clearcoatRoughnessMap,Z=T&&!!E.iridescenceMap,Me=T&&!!E.iridescenceThicknessMap,Pe=$&&!!E.sheenColorMap,Ue=$&&!!E.sheenRoughnessMap,De=!!E.specularMap,Ke=!!E.specularColorMap,it=!!E.specularIntensityMap,ut=ce&&!!E.transmissionMap,K=ce&&!!E.thicknessMap,Ne=!!E.gradientMap,xe=!!E.alphaMap,Ie=E.alphaTest>0,He=!!E.alphaHash,Ae=!!E.extensions;let $e=aa;E.toneMapped&&(ve===null||ve.isXRRenderTarget===!0)&&($e=r.toneMapping);const je={shaderID:ie,shaderType:E.type,shaderName:E.name,vertexShader:be,fragmentShader:Re,defines:E.defines,customVertexShaderID:Oe,customFragmentShaderID:ne,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:g,batching:Se,batchingColor:Se&&Q._colorsTexture!==null,instancing:nt,instancingColor:nt&&Q.instanceColor!==null,instancingMorph:nt&&Q.morphTexture!==null,outputColorSpace:ve===null?r.outputColorSpace:ve.isXRRenderTarget===!0?ve.texture.colorSpace:Dt.workingColorSpace,alphaToCoverage:!!E.alphaToCoverage,map:Ge,matcap:_t,envMap:Je,envMapMode:Je&&le.mapping,envMapCubeUVHeight:te,aoMap:rt,lightMap:xt,bumpMap:lt,normalMap:ot,displacementMap:Pt,emissiveMap:Zt,normalMapObjectSpace:ot&&E.normalMapType===mb,normalMapTangentSpace:ot&&E.normalMapType===B_,packedNormalMap:ot&&E.normalMapType===B_&&n2(E.normalMap.format),metalnessMap:ze,roughnessMap:dt,anisotropy:q,anisotropyMap:me,clearcoat:Et,clearcoatMap:we,clearcoatNormalMap:Le,clearcoatRoughnessMap:ge,dispersion:wt,retroreflection:z,iridescence:T,iridescenceMap:Z,iridescenceThicknessMap:Me,sheen:$,sheenColorMap:Pe,sheenRoughnessMap:Ue,specularMap:De,specularColorMap:Ke,specularIntensityMap:it,transmission:ce,transmissionMap:ut,thicknessMap:K,gradientMap:Ne,opaque:E.transparent===!1&&E.blending===el&&E.alphaToCoverage===!1,alphaMap:xe,alphaTest:Ie,alphaHash:He,combine:E.combine,mapUv:Ge&&M(E.map.channel),aoMapUv:rt&&M(E.aoMap.channel),lightMapUv:xt&&M(E.lightMap.channel),bumpMapUv:lt&&M(E.bumpMap.channel),normalMapUv:ot&&M(E.normalMap.channel),displacementMapUv:Pt&&M(E.displacementMap.channel),emissiveMapUv:Zt&&M(E.emissiveMap.channel),metalnessMapUv:ze&&M(E.metalnessMap.channel),roughnessMapUv:dt&&M(E.roughnessMap.channel),anisotropyMapUv:me&&M(E.anisotropyMap.channel),clearcoatMapUv:we&&M(E.clearcoatMap.channel),clearcoatNormalMapUv:Le&&M(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ge&&M(E.clearcoatRoughnessMap.channel),iridescenceMapUv:Z&&M(E.iridescenceMap.channel),iridescenceThicknessMapUv:Me&&M(E.iridescenceThicknessMap.channel),sheenColorMapUv:Pe&&M(E.sheenColorMap.channel),sheenRoughnessMapUv:Ue&&M(E.sheenRoughnessMap.channel),specularMapUv:De&&M(E.specularMap.channel),specularColorMapUv:Ke&&M(E.specularColorMap.channel),specularIntensityMapUv:it&&M(E.specularIntensityMap.channel),transmissionMapUv:ut&&M(E.transmissionMap.channel),thicknessMapUv:K&&M(E.thicknessMap.channel),alphaMapUv:xe&&M(E.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(ot||q),vertexNormals:!!W.attributes.normal,vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:Q.isPoints===!0&&!!W.attributes.uv&&(Ge||xe),fog:!!k,useFog:E.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:E.wireframe===!1&&(E.flatShading===!0||W.attributes.normal===void 0&&ot===!1&&(E.isMeshLambertMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isMeshPhysicalMaterial)),sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:v,reversedDepthBuffer:Ce,skinning:Q.isSkinnedMesh===!0,hasPositionAttribute:W.attributes.position!==void 0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:he,numSunLights:F.sun.length,numDirLights:F.directional.length,numPointLights:F.point.length,numSpotLights:F.spot.length,numSpotLightMaps:F.spotLightMap.length,numRectAreaLights:F.rectArea.length,numHemiLights:F.hemi.length,numSunLightShadows:F.sunShadowMap.length,numDirLightShadows:F.directionalShadowMap.length,numPointLightShadows:F.pointShadowMap.length,numSpotLightShadows:F.spotShadowMap.length,numSpotLightShadowsWithMaps:F.numSpotLightShadowsWithMaps,numLightProbes:F.numLightProbes,numLightProbeGrids:se.length,numClippingPlanes:c.numPlanes,numClipIntersection:c.numIntersection,dithering:E.dithering,shadowMapEnabled:r.shadowMap.enabled&&G.length>0,shadowMapType:r.shadowMap.type,toneMapping:$e,decodeVideoTexture:Ge&&E.map.isVideoTexture===!0&&Dt.getTransfer(E.map.colorSpace)===Gt,decodeVideoTextureEmissive:Zt&&E.emissiveMap.isVideoTexture===!0&&Dt.getTransfer(E.emissiveMap.colorSpace)===Gt,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===ta,flipSided:E.side===ai,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:Ae&&E.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ae&&E.extensions.multiDraw===!0||Se)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return je.vertexUv1s=m.has(1),je.vertexUv2s=m.has(2),je.vertexUv3s=m.has(3),m.clear(),je}function y(E){const F=[];if(E.shaderID?F.push(E.shaderID):(F.push(E.customVertexShaderID),F.push(E.customFragmentShaderID)),E.defines!==void 0)for(const G in E.defines)F.push(G),F.push(E.defines[G]);return E.isRawShaderMaterial===!1&&(S(F,E),O(F,E),F.push(r.outputColorSpace)),F.push(E.customProgramCacheKey),F.join()}function S(E,F){E.push(F.precision),E.push(F.outputColorSpace),E.push(F.envMapMode),E.push(F.envMapCubeUVHeight),E.push(F.mapUv),E.push(F.alphaMapUv),E.push(F.lightMapUv),E.push(F.aoMapUv),E.push(F.bumpMapUv),E.push(F.normalMapUv),E.push(F.displacementMapUv),E.push(F.emissiveMapUv),E.push(F.metalnessMapUv),E.push(F.roughnessMapUv),E.push(F.anisotropyMapUv),E.push(F.clearcoatMapUv),E.push(F.clearcoatNormalMapUv),E.push(F.clearcoatRoughnessMapUv),E.push(F.iridescenceMapUv),E.push(F.iridescenceThicknessMapUv),E.push(F.sheenColorMapUv),E.push(F.sheenRoughnessMapUv),E.push(F.specularMapUv),E.push(F.specularColorMapUv),E.push(F.specularIntensityMapUv),E.push(F.transmissionMapUv),E.push(F.thicknessMapUv),E.push(F.combine),E.push(F.fogExp2),E.push(F.sizeAttenuation),E.push(F.morphTargetsCount),E.push(F.morphAttributeCount),E.push(F.numSunLights),E.push(F.numDirLights),E.push(F.numPointLights),E.push(F.numSpotLights),E.push(F.numSpotLightMaps),E.push(F.numHemiLights),E.push(F.numRectAreaLights),E.push(F.numSunLightShadows),E.push(F.numDirLightShadows),E.push(F.numPointLightShadows),E.push(F.numSpotLightShadows),E.push(F.numSpotLightShadowsWithMaps),E.push(F.numLightProbes),E.push(F.shadowMapType),E.push(F.toneMapping),E.push(F.numClippingPlanes),E.push(F.numClipIntersection),E.push(F.depthPacking)}function O(E,F){f.disableAll(),F.instancing&&f.enable(0),F.instancingColor&&f.enable(1),F.instancingMorph&&f.enable(2),F.matcap&&f.enable(3),F.envMap&&f.enable(4),F.normalMapObjectSpace&&f.enable(5),F.normalMapTangentSpace&&f.enable(6),F.clearcoat&&f.enable(7),F.iridescence&&f.enable(8),F.alphaTest&&f.enable(9),F.vertexColors&&f.enable(10),F.vertexAlphas&&f.enable(11),F.vertexUv1s&&f.enable(12),F.vertexUv2s&&f.enable(13),F.vertexUv3s&&f.enable(14),F.vertexTangents&&f.enable(15),F.anisotropy&&f.enable(16),F.alphaHash&&f.enable(17),F.batching&&f.enable(18),F.dispersion&&f.enable(19),F.retroreflection&&f.enable(24),F.batchingColor&&f.enable(20),F.gradientMap&&f.enable(21),F.packedNormalMap&&f.enable(22),F.vertexNormals&&f.enable(23),E.push(f.mask),f.disableAll(),F.fog&&f.enable(0),F.useFog&&f.enable(1),F.flatShading&&f.enable(2),F.logarithmicDepthBuffer&&f.enable(3),F.reversedDepthBuffer&&f.enable(4),F.skinning&&f.enable(5),F.morphTargets&&f.enable(6),F.morphNormals&&f.enable(7),F.morphColors&&f.enable(8),F.premultipliedAlpha&&f.enable(9),F.shadowMapEnabled&&f.enable(10),F.doubleSided&&f.enable(11),F.flipSided&&f.enable(12),F.useDepthPacking&&f.enable(13),F.dithering&&f.enable(14),F.transmission&&f.enable(15),F.sheen&&f.enable(16),F.opaque&&f.enable(17),F.pointsUvs&&f.enable(18),F.decodeVideoTexture&&f.enable(19),F.decodeVideoTextureEmissive&&f.enable(20),F.alphaToCoverage&&f.enable(21),F.numLightProbeGrids>0&&f.enable(22),F.hasPositionAttribute&&f.enable(23),E.push(f.mask)}function D(E){const F=x[E.type];let G;if(F){const X=ea[F];G=ll.clone(X.uniforms)}else G=E.uniforms;return G}function w(E,F){let G=_.get(F);return G!==void 0?++G.usedTimes:(G=new JR(r,F,E,l),h.push(G),_.set(F,G)),G}function P(E){if(--E.usedTimes===0){const F=h.indexOf(E);h[F]=h[h.length-1],h.pop(),_.delete(E.cacheKey),E.destroy()}}function N(E){p.remove(E)}function I(){p.dispose()}return{getParameters:R,getProgramCacheKey:y,getUniforms:D,acquireProgram:w,releaseProgram:P,releaseShaderCache:N,programs:h,dispose:I}}function a2(){let r=new WeakMap;function e(f){return r.has(f)}function i(f){let p=r.get(f);return p===void 0&&(p={},r.set(f,p)),p}function s(f){r.delete(f)}function l(f,p,m){r.get(f)[p]=m}function c(){r=new WeakMap}return{has:e,get:i,remove:s,update:l,dispose:c}}function s2(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.materialVariant!==e.materialVariant?r.materialVariant-e.materialVariant:r.z!==e.z?r.z-e.z:r.id-e.id}function Lv(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function Uv(){const r=[];let e=0;const i=[],s=[],l=[];function c(){e=0,i.length=0,s.length=0,l.length=0}function f(g){let x=0;return g.isInstancedMesh&&(x+=2),g.isSkinnedMesh&&(x+=1),x}function p(g,x,M,R,y,S){let O=r[e];return O===void 0?(O={id:g.id,object:g,geometry:x,material:M,materialVariant:f(g),groupOrder:R,renderOrder:g.renderOrder,z:y,group:S},r[e]=O):(O.id=g.id,O.object=g,O.geometry=x,O.material=M,O.materialVariant=f(g),O.groupOrder=R,O.renderOrder=g.renderOrder,O.z=y,O.group=S),e++,O}function m(g,x,M,R,y,S,O){O.reversedDepth===!0&&(y=-y);const D=p(g,x,M,R,y,S);M.transmission>0?s.push(D):M.transparent===!0?l.push(D):i.push(D)}function h(g,x,M,R,y,S){const O=p(g,x,M,R,y,S);M.transmission>0?s.unshift(O):M.transparent===!0?l.unshift(O):i.unshift(O)}function _(g,x){i.length>1&&i.sort(g||s2),s.length>1&&s.sort(x||Lv),l.length>1&&l.sort(x||Lv)}function v(){for(let g=e,x=r.length;g<x;g++){const M=r[g];if(M.id===null)break;M.id=null,M.object=null,M.geometry=null,M.material=null,M.group=null}}return{opaque:i,transmissive:s,transparent:l,init:c,push:m,unshift:h,finish:v,sort:_}}function r2(){let r=new WeakMap;function e(s,l){const c=r.get(s);let f;return c===void 0?(f=new Uv,r.set(s,[f])):l>=c.length?(f=new Uv,c.push(f)):f=c[l],f}function i(){r=new WeakMap}return{get:e,dispose:i}}function o2(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={direction:new ae,color:new Lt};break;case"SpotLight":i={position:new ae,direction:new ae,color:new Lt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new ae,color:new Lt,distance:0,decay:0};break;case"HemisphereLight":i={direction:new ae,skyColor:new Lt,groundColor:new Lt};break;case"RectAreaLight":i={color:new Lt,position:new ae,halfWidth:new ae,halfHeight:new ae};break}return r[e.id]=i,i}}}function l2(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"SpotLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"PointLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=i,i}}}let c2=0;function u2(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function f2(r){const e=new o2,i=l2(),s={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new ae);const l=new ae,c=new ln,f=new ln;function p(h){let _=0,v=0,g=0;for(let Q=0;Q<9;Q++)s.probe[Q].set(0,0,0);let x=0,M=0,R=0,y=0,S=0,O=0,D=0,w=0,P=0,N=0,I=0,E=0,F=0,G=0;h.sort(u2);for(let Q=0,se=h.length;Q<se;Q++){const k=h[Q],W=k.color,B=k.intensity,H=k.distance;let le=null;if(k.shadow&&k.shadow.map&&(k.shadow.map.texture.format===Xs?le=k.shadow.map.texture:le=k.shadow.map.depthTexture||k.shadow.map.texture),k.isAmbientLight)_+=W.r*B,v+=W.g*B,g+=W.b*B;else if(k.isLightProbe){for(let te=0;te<9;te++)s.probe[te].addScaledVector(k.sh.coefficients[te],B);G++}else if(k.isSunLight){const te=e.get(k);if(te.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){const ie=k.shadow,U=i.get(k);U.shadowIntensity=ie.intensity,U.shadowBias=ie.bias,U.shadowNormalBias=ie.normalBias,U.shadowRadius=ie.radius,U.shadowMapSize.copy(ie.mapSize).multiply(ie.getFrameExtents()),s.sunShadow[M]=U,s.sunShadowMap[M]=le;const J=ie.getViewportCount();for(let he=0;he<J;he++)s.sunShadowMatrix[R+he]=ie.getMatrix(he),s.sunShadowCascade[R+he]=ie._cascadeData[he];R+=J,M++}s.sun[x]=te,x++}else if(k.isDirectionalLight){const te=e.get(k);if(te.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){const ie=k.shadow,U=i.get(k);U.shadowIntensity=ie.intensity,U.shadowBias=ie.bias,U.shadowNormalBias=ie.normalBias,U.shadowRadius=ie.radius,U.shadowMapSize=ie.mapSize,s.directionalShadow[y]=U,s.directionalShadowMap[y]=le,s.directionalShadowMatrix[y]=k.shadow.matrix,P++}s.directional[y]=te,y++}else if(k.isSpotLight){const te=e.get(k);te.position.setFromMatrixPosition(k.matrixWorld),te.color.copy(W).multiplyScalar(B),te.distance=H,te.coneCos=Math.cos(k.angle),te.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),te.decay=k.decay,s.spot[O]=te;const ie=k.shadow;if(k.map&&(s.spotLightMap[E]=k.map,E++,ie.updateMatrices(k),k.castShadow&&F++),s.spotLightMatrix[O]=ie.matrix,k.castShadow){const U=i.get(k);U.shadowIntensity=ie.intensity,U.shadowBias=ie.bias,U.shadowNormalBias=ie.normalBias,U.shadowRadius=ie.radius,U.shadowMapSize=ie.mapSize,s.spotShadow[O]=U,s.spotShadowMap[O]=le,I++}O++}else if(k.isRectAreaLight){const te=e.get(k);te.color.copy(W).multiplyScalar(B),te.halfWidth.set(k.width*.5,0,0),te.halfHeight.set(0,k.height*.5,0),s.rectArea[D]=te,D++}else if(k.isPointLight){const te=e.get(k);if(te.color.copy(k.color).multiplyScalar(k.intensity),te.distance=k.distance,te.decay=k.decay,k.castShadow){const ie=k.shadow,U=i.get(k);U.shadowIntensity=ie.intensity,U.shadowBias=ie.bias,U.shadowNormalBias=ie.normalBias,U.shadowRadius=ie.radius,U.shadowMapSize=ie.mapSize,U.shadowCameraNear=ie.camera.near,U.shadowCameraFar=ie.camera.far,s.pointShadow[S]=U,s.pointShadowMap[S]=le,s.pointShadowMatrix[S]=k.shadow.matrix,N++}s.point[S]=te,S++}else if(k.isHemisphereLight){const te=e.get(k);te.skyColor.copy(k.color).multiplyScalar(B),te.groundColor.copy(k.groundColor).multiplyScalar(B),s.hemi[w]=te,w++}}D>0&&(r.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Ve.LTC_FLOAT_1,s.rectAreaLTC2=Ve.LTC_FLOAT_2):(s.rectAreaLTC1=Ve.LTC_HALF_1,s.rectAreaLTC2=Ve.LTC_HALF_2)),s.ambient[0]=_,s.ambient[1]=v,s.ambient[2]=g;const X=s.hash;(X.sunLength!==x||X.directionalLength!==y||X.pointLength!==S||X.spotLength!==O||X.rectAreaLength!==D||X.hemiLength!==w||X.numSunShadows!==M||X.numDirectionalShadows!==P||X.numPointShadows!==N||X.numSpotShadows!==I||X.numSpotMaps!==E||X.numLightProbes!==G)&&(s.sun.length=x,s.directional.length=y,s.spot.length=O,s.rectArea.length=D,s.point.length=S,s.hemi.length=w,s.sunShadow.length=M,s.sunShadowMap.length=M,s.sunShadowMatrix.length=R,s.sunShadowCascade.length=R,s.directionalShadow.length=P,s.directionalShadowMap.length=P,s.directionalShadowMatrix.length=P,s.pointShadow.length=N,s.pointShadowMap.length=N,s.pointShadowMatrix.length=N,s.spotShadow.length=I,s.spotShadowMap.length=I,s.spotLightMatrix.length=I+E-F,s.spotLightMap.length=E,s.numSpotLightShadowsWithMaps=F,s.numLightProbes=G,X.sunLength=x,X.directionalLength=y,X.pointLength=S,X.spotLength=O,X.rectAreaLength=D,X.hemiLength=w,X.numSunShadows=M,X.numDirectionalShadows=P,X.numPointShadows=N,X.numSpotShadows=I,X.numSpotMaps=E,X.numLightProbes=G,s.version=c2++)}function m(h,_){let v=0,g=0,x=0,M=0,R=0,y=0;const S=_.matrixWorldInverse;for(let O=0,D=h.length;O<D;O++){const w=h[O];if(w.isSunLight){const P=s.sun[v];P.direction.setFromMatrixPosition(w.matrixWorld),P.direction.transformDirection(S),v++}else if(w.isDirectionalLight){const P=s.directional[g];P.direction.setFromMatrixPosition(w.matrixWorld),l.setFromMatrixPosition(w.target.matrixWorld),P.direction.sub(l),P.direction.transformDirection(S),g++}else if(w.isSpotLight){const P=s.spot[M];P.position.setFromMatrixPosition(w.matrixWorld),P.position.applyMatrix4(S),P.direction.setFromMatrixPosition(w.matrixWorld),l.setFromMatrixPosition(w.target.matrixWorld),P.direction.sub(l),P.direction.transformDirection(S),M++}else if(w.isRectAreaLight){const P=s.rectArea[R];P.position.setFromMatrixPosition(w.matrixWorld),P.position.applyMatrix4(S),f.identity(),c.copy(w.matrixWorld),c.premultiply(S),f.extractRotation(c),P.halfWidth.set(w.width*.5,0,0),P.halfHeight.set(0,w.height*.5,0),P.halfWidth.applyMatrix4(f),P.halfHeight.applyMatrix4(f),R++}else if(w.isPointLight){const P=s.point[x];P.position.setFromMatrixPosition(w.matrixWorld),P.position.applyMatrix4(S),x++}else if(w.isHemisphereLight){const P=s.hemi[y];P.direction.setFromMatrixPosition(w.matrixWorld),P.direction.transformDirection(S),y++}}}return{setup:p,setupView:m,state:s}}function Ov(r){const e=new f2(r),i=[],s=[],l=[];function c(g){v.camera=g,i.length=0,s.length=0,l.length=0}function f(g){i.push(g)}function p(g){s.push(g)}function m(g){l.push(g)}function h(){e.setup(i)}function _(g){e.setupView(i,g)}const v={lightsArray:i,shadowsArray:s,lightProbeGridArray:l,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:c,state:v,setupLights:h,setupLightsView:_,pushLight:f,pushShadow:p,pushLightProbeGrid:m}}function d2(r){let e=new WeakMap;function i(l,c=0){const f=e.get(l);let p;return f===void 0?(p=new Ov(r),e.set(l,[p])):c>=f.length?(p=new Ov(r),f.push(p)):p=f[c],p}function s(){e=new WeakMap}return{get:i,dispose:s}}const h2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,p2=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,m2=[new ae(1,0,0),new ae(-1,0,0),new ae(0,1,0),new ae(0,-1,0),new ae(0,0,1),new ae(0,0,-1)],g2=[new ae(0,-1,0),new ae(0,-1,0),new ae(0,0,1),new ae(0,0,-1),new ae(0,-1,0),new ae(0,-1,0)],Pv=new ln,Zo=new ae,uh=new ae;function _2(r,e,i){let s=new Dx;const l=new st,c=new st,f=new on,p=new ME,m=new bE,h={},_=i.maxTextureSize,v={[Vs]:ai,[ai]:Vs,[ta]:ta},g=new Rn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new st},radius:{value:4}},vertexShader:h2,fragmentShader:p2}),x=g.clone();x.defines.HORIZONTAL_PASS=1;const M=new _i;M.setAttribute("position",new Vi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const R=new Gi(M,g),y=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=$c;let S=this.type;this.render=function(N,I,E){if(y.enabled===!1||y.autoUpdate===!1&&y.needsUpdate===!1||N.length===0)return;this.type===qM&&(ft("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=$c);const F=r.getRenderTarget(),G=r.getActiveCubeFace(),X=r.getActiveMipmapLevel(),Q=r.state;Q.setBlending(ia),Q.buffers.depth.getReversed()===!0?Q.buffers.color.setClear(0,0,0,0):Q.buffers.color.setClear(1,1,1,1),Q.buffers.depth.setTest(!0),Q.setScissorTest(!1);const se=S!==this.type;se&&I.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(W=>W.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,W=N.length;k<W;k++){const B=N[k],H=B.shadow;if(H===void 0){ft("WebGLShadowMap:",B,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;l.copy(H.mapSize);const le=H.getFrameExtents();l.multiply(le),c.copy(H.mapSize),(l.x>_||l.y>_)&&(l.x>_&&(c.x=Math.floor(_/le.x),l.x=c.x*le.x,H.mapSize.x=c.x),l.y>_&&(c.y=Math.floor(_/le.y),l.y=c.y*le.y,H.mapSize.y=c.y));const te=r.state.buffers.depth.getReversed();if(H.camera._reversedDepth=te,H.map===null||se===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===Qo){if(B.isPointLight){ft("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new On(l.x,l.y,{format:Xs,type:kn,minFilter:Un,magFilter:Un,generateMipmaps:!1}),H.map.texture.name=B.name+".shadowMap",H.map.depthTexture=new ol(l.x,l.y,ii),H.map.depthTexture.name=B.name+".shadowMapDepth",H.map.depthTexture.format=La,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=fn,H.map.depthTexture.magFilter=fn}else B.isPointLight?(H.map=new Hx(l.x),H.map.depthTexture=new vE(l.x,sa)):(H.map=new On(l.x,l.y),H.map.depthTexture=new ol(l.x,l.y,sa)),H.map.depthTexture.name=B.name+".shadowMap",H.map.depthTexture.format=La,this.type===$c?(H.map.depthTexture.compareFunction=te?wp:Rp,H.map.depthTexture.minFilter=Un,H.map.depthTexture.magFilter=Un):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=fn,H.map.depthTexture.magFilter=fn);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==l.x||H.map.height!==l.y)&&H.map.setSize(l.x,l.y);const ie=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();B.isPointLight!==!0&&H.updateMatrices(B,E);for(let U=0;U<ie;U++){const J=H.getCamera(U);if(B.isPointLight){const he=H.camera,be=H.matrix,Re=B.distance||he.far;Re!==he.far&&(he.far=Re,he.updateProjectionMatrix()),Zo.setFromMatrixPosition(B.matrixWorld),he.position.copy(Zo),uh.copy(he.position),uh.add(m2[U]),he.up.copy(g2[U]),he.lookAt(uh),he.updateMatrixWorld(),be.makeTranslation(-Zo.x,-Zo.y,-Zo.z),Pv.multiplyMatrices(he.projectionMatrix,he.matrixWorldInverse),H._frustum.setFromProjectionMatrix(Pv,he.coordinateSystem,he.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)r.setRenderTarget(H.map,U),r.clear();else{U===0&&(r.setRenderTarget(H.map),r.clear());const he=H.getViewport(U);f.set(c.x*he.x,c.y*he.y,c.x*he.z,c.y*he.w),Q.viewport(f)}s=H.getFrustum(U),w(I,E,J,B,this.type)}H.isPointLightShadow!==!0&&this.type===Qo&&O(H,E),H.needsUpdate=!1}S=this.type,y.needsUpdate=!1,r.setRenderTarget(F,G,X)};function O(N,I){const E=e.update(R);g.defines.VSM_SAMPLES!==N.blurSamples&&(g.defines.VSM_SAMPLES=N.blurSamples,x.defines.VSM_SAMPLES=N.blurSamples,g.needsUpdate=!0,x.needsUpdate=!0),N.mapPass===null?N.mapPass=new On(l.x,l.y,{format:Xs,type:kn}):(N.mapPass.width!==N.map.width||N.mapPass.height!==N.map.height)&&N.mapPass.setSize(N.map.width,N.map.height),g.uniforms.shadow_pass.value=N.map.depthTexture,g.uniforms.resolution.value.set(N.map.width,N.map.height),g.uniforms.radius.value=N.radius,r.setRenderTarget(N.mapPass),r.clear(),r.renderBufferDirect(I,null,E,g,R,null),x.uniforms.shadow_pass.value=N.mapPass.texture,x.uniforms.resolution.value.set(N.map.width,N.map.height),x.uniforms.radius.value=N.radius,r.setRenderTarget(N.map),r.clear(),r.renderBufferDirect(I,null,E,x,R,null)}function D(N,I,E,F){let G=null;const X=E.isPointLight===!0?N.customDistanceMaterial:N.customDepthMaterial;if(X!==void 0)G=X;else if(G=E.isPointLight===!0?m:p,r.localClippingEnabled&&I.clipShadows===!0&&Array.isArray(I.clippingPlanes)&&I.clippingPlanes.length!==0||I.displacementMap&&I.displacementScale!==0||I.alphaMap&&I.alphaTest>0||I.map&&I.alphaTest>0||I.alphaToCoverage===!0){const Q=G.uuid,se=I.uuid;let k=h[Q];k===void 0&&(k={},h[Q]=k);let W=k[se];W===void 0&&(W=G.clone(),k[se]=W,I.addEventListener("dispose",P)),G=W}if(G.visible=I.visible,G.wireframe=I.wireframe,F===Qo?G.side=I.shadowSide!==null?I.shadowSide:I.side:G.side=I.shadowSide!==null?I.shadowSide:v[I.side],G.alphaMap=I.alphaMap,G.alphaTest=I.alphaToCoverage===!0?.5:I.alphaTest,G.map=I.map,G.clipShadows=I.clipShadows,G.clippingPlanes=I.clippingPlanes,G.clipIntersection=I.clipIntersection,G.displacementMap=I.displacementMap,G.displacementScale=I.displacementScale,G.displacementBias=I.displacementBias,G.wireframeLinewidth=I.wireframeLinewidth,G.linewidth=I.linewidth,E.isPointLight===!0&&G.isMeshDistanceMaterial===!0){const Q=r.properties.get(G);Q.light=E}return G}function w(N,I,E,F,G){if(N.visible===!1)return;if(N.layers.test(I.layers)&&(N.isMesh||N.isLine||N.isPoints)&&(N.castShadow||N.receiveShadow&&G===Qo)&&(!N.frustumCulled||N.intersectsFrustum(s))){N.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,N.matrixWorld);const se=e.update(N),k=N.material;if(Array.isArray(k)){const W=se.groups;for(let B=0,H=W.length;B<H;B++){const le=W[B],te=k[le.materialIndex];if(te&&te.visible){const ie=D(N,te,F,G);N.onBeforeShadow(r,N,I,E,se,ie,le),r.renderBufferDirect(E,null,se,ie,N,le),N.onAfterShadow(r,N,I,E,se,ie,le)}}}else if(k.visible){const W=D(N,k,F,G);N.onBeforeShadow(r,N,I,E,se,W,null),r.renderBufferDirect(E,null,se,W,N,null),N.onAfterShadow(r,N,I,E,se,W,null)}}const Q=N.children;for(let se=0,k=Q.length;se<k;se++)w(Q[se],I,E,F,G)}function P(N){N.target.removeEventListener("dispose",P);for(const E in h){const F=h[E],G=N.target.uuid;G in F&&(F[G].dispose(),delete F[G])}}}function v2(r,e){function i(){let K=!1;const Ne=new on;let xe=null;const Ie=new on(0,0,0,0);return{setMask:function(He){xe!==He&&!K&&(r.colorMask(He,He,He,He),xe=He)},setLocked:function(He){K=He},setClear:function(He,Ae,$e,je,Vt){Vt===!0&&(He*=je,Ae*=je,$e*=je),Ne.set(He,Ae,$e,je),Ie.equals(Ne)===!1&&(r.clearColor(He,Ae,$e,je),Ie.copy(Ne))},reset:function(){K=!1,xe=null,Ie.set(-1,0,0,0)}}}function s(){let K=!1,Ne=!1,xe=null,Ie=null,He=null;return{setReversed:function(Ae){if(Ne!==Ae){const $e=e.get("EXT_clip_control");Ae?$e.clipControlEXT($e.LOWER_LEFT_EXT,$e.ZERO_TO_ONE_EXT):$e.clipControlEXT($e.LOWER_LEFT_EXT,$e.NEGATIVE_ONE_TO_ONE_EXT),Ne=Ae;const je=He;He=null,this.setClear(je)}},getReversed:function(){return Ne},setTest:function(Ae){Ae?ve(r.DEPTH_TEST):Ce(r.DEPTH_TEST)},setMask:function(Ae){xe!==Ae&&!K&&(r.depthMask(Ae),xe=Ae)},setFunc:function(Ae){if(Ne&&(Ae=Rb[Ae]),Ie!==Ae){switch(Ae){case bh:r.depthFunc(r.NEVER);break;case Eh:r.depthFunc(r.ALWAYS);break;case Th:r.depthFunc(r.LESS);break;case il:r.depthFunc(r.LEQUAL);break;case Ah:r.depthFunc(r.EQUAL);break;case Rh:r.depthFunc(r.GEQUAL);break;case wh:r.depthFunc(r.GREATER);break;case Ch:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}Ie=Ae}},setLocked:function(Ae){K=Ae},setClear:function(Ae){He!==Ae&&(He=Ae,Ne&&(Ae=1-Ae),r.clearDepth(Ae))},reset:function(){K=!1,xe=null,Ie=null,He=null,Ne=!1}}}function l(){let K=!1,Ne=null,xe=null,Ie=null,He=null,Ae=null,$e=null,je=null,Vt=null;return{setTest:function(Ut){K||(Ut?ve(r.STENCIL_TEST):Ce(r.STENCIL_TEST))},setMask:function(Ut){Ne!==Ut&&!K&&(r.stencilMask(Ut),Ne=Ut)},setFunc:function(Ut,Pn,ri){(xe!==Ut||Ie!==Pn||He!==ri)&&(r.stencilFunc(Ut,Pn,ri),xe=Ut,Ie=Pn,He=ri)},setOp:function(Ut,Pn,ri){(Ae!==Ut||$e!==Pn||je!==ri)&&(r.stencilOp(Ut,Pn,ri),Ae=Ut,$e=Pn,je=ri)},setLocked:function(Ut){K=Ut},setClear:function(Ut){Vt!==Ut&&(r.clearStencil(Ut),Vt=Ut)},reset:function(){K=!1,Ne=null,xe=null,Ie=null,He=null,Ae=null,$e=null,je=null,Vt=null}}}const c=new i,f=new s,p=new l,m=new WeakMap,h=new WeakMap;let _={},v={},g={},x=new WeakMap,M=[],R=null,y=!1,S=null,O=null,D=null,w=null,P=null,N=null,I=null,E=new Lt(0,0,0),F=0,G=!1,X=null,Q=null,se=null,k=null,W=null;const B=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,le=0;const te=r.getParameter(r.VERSION);te.indexOf("WebGL")!==-1?(le=parseFloat(/^WebGL (\d)/.exec(te)[1]),H=le>=1):te.indexOf("OpenGL ES")!==-1&&(le=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),H=le>=2);let ie=null,U={};const J=r.getParameter(r.SCISSOR_BOX),he=r.getParameter(r.VIEWPORT),be=new on().fromArray(J),Re=new on().fromArray(he);function Oe(K,Ne,xe,Ie){const He=new Uint8Array(4),Ae=r.createTexture();r.bindTexture(K,Ae),r.texParameteri(K,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(K,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let $e=0;$e<xe;$e++)K===r.TEXTURE_3D||K===r.TEXTURE_2D_ARRAY?r.texImage3D(Ne,0,r.RGBA,1,1,Ie,0,r.RGBA,r.UNSIGNED_BYTE,He):r.texImage2D(Ne+$e,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,He);return Ae}const ne={};ne[r.TEXTURE_2D]=Oe(r.TEXTURE_2D,r.TEXTURE_2D,1),ne[r.TEXTURE_CUBE_MAP]=Oe(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),ne[r.TEXTURE_2D_ARRAY]=Oe(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),ne[r.TEXTURE_3D]=Oe(r.TEXTURE_3D,r.TEXTURE_3D,1,1),c.setClear(0,0,0,1),f.setClear(1),p.setClear(0),ve(r.DEPTH_TEST),f.setFunc(il),lt(!1),ot(P_),ve(r.CULL_FACE),rt(ia);function ve(K){_[K]!==!0&&(r.enable(K),_[K]=!0)}function Ce(K){_[K]!==!1&&(r.disable(K),_[K]=!1)}function nt(K,Ne){return g[K]!==Ne?(r.bindFramebuffer(K,Ne),g[K]=Ne,K===r.DRAW_FRAMEBUFFER&&(g[r.FRAMEBUFFER]=Ne),K===r.FRAMEBUFFER&&(g[r.DRAW_FRAMEBUFFER]=Ne),!0):!1}function Se(K,Ne){let xe=M,Ie=!1;if(K){xe=x.get(Ne),xe===void 0&&(xe=[],x.set(Ne,xe));const He=K.textures;if(xe.length!==He.length||xe[0]!==r.COLOR_ATTACHMENT0){for(let Ae=0,$e=He.length;Ae<$e;Ae++)xe[Ae]=r.COLOR_ATTACHMENT0+Ae;xe.length=He.length,Ie=!0}}else xe[0]!==r.BACK&&(xe[0]=r.BACK,Ie=!0);Ie&&r.drawBuffers(xe)}function Ge(K){return R!==K?(r.useProgram(K),R=K,!0):!1}const _t={[Br]:r.FUNC_ADD,[jM]:r.FUNC_SUBTRACT,[KM]:r.FUNC_REVERSE_SUBTRACT};_t[ZM]=r.MIN,_t[QM]=r.MAX;const Je={[JM]:r.ZERO,[$M]:r.ONE,[eb]:r.SRC_COLOR,[px]:r.SRC_ALPHA,[rb]:r.SRC_ALPHA_SATURATE,[ab]:r.DST_COLOR,[nb]:r.DST_ALPHA,[tb]:r.ONE_MINUS_SRC_COLOR,[mx]:r.ONE_MINUS_SRC_ALPHA,[sb]:r.ONE_MINUS_DST_COLOR,[ib]:r.ONE_MINUS_DST_ALPHA,[ob]:r.CONSTANT_COLOR,[lb]:r.ONE_MINUS_CONSTANT_COLOR,[cb]:r.CONSTANT_ALPHA,[ub]:r.ONE_MINUS_CONSTANT_ALPHA};function rt(K,Ne,xe,Ie,He,Ae,$e,je,Vt,Ut){if(K===ia){y===!0&&(Ce(r.BLEND),y=!1);return}if(y===!1&&(ve(r.BLEND),y=!0),K!==YM){if(K!==S||Ut!==G){if((O!==Br||P!==Br)&&(r.blendEquation(r.FUNC_ADD),O=Br,P=Br),Ut)switch(K){case el:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Mh:r.blendFunc(r.ONE,r.ONE);break;case I_:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case F_:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:zt("WebGLState: Invalid blending: ",K);break}else switch(K){case el:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Mh:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case I_:zt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case F_:zt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:zt("WebGLState: Invalid blending: ",K);break}D=null,w=null,N=null,I=null,E.set(0,0,0),F=0,S=K,G=Ut}return}He=He||Ne,Ae=Ae||xe,$e=$e||Ie,(Ne!==O||He!==P)&&(r.blendEquationSeparate(_t[Ne],_t[He]),O=Ne,P=He),(xe!==D||Ie!==w||Ae!==N||$e!==I)&&(r.blendFuncSeparate(Je[xe],Je[Ie],Je[Ae],Je[$e]),D=xe,w=Ie,N=Ae,I=$e),(je.equals(E)===!1||Vt!==F)&&(r.blendColor(je.r,je.g,je.b,Vt),E.copy(je),F=Vt),S=K,G=!1}function xt(K,Ne){K.side===ta?Ce(r.CULL_FACE):ve(r.CULL_FACE);let xe=K.side===ai;Ne&&(xe=!xe),lt(xe),K.blending===el&&K.transparent===!1?rt(ia):rt(K.blending,K.blendEquation,K.blendSrc,K.blendDst,K.blendEquationAlpha,K.blendSrcAlpha,K.blendDstAlpha,K.blendColor,K.blendAlpha,K.premultipliedAlpha),f.setFunc(K.depthFunc),f.setTest(K.depthTest),f.setMask(K.depthWrite),c.setMask(K.colorWrite);const Ie=K.stencilWrite;p.setTest(Ie),Ie&&(p.setMask(K.stencilWriteMask),p.setFunc(K.stencilFunc,K.stencilRef,K.stencilFuncMask),p.setOp(K.stencilFail,K.stencilZFail,K.stencilZPass)),Zt(K.polygonOffset,K.polygonOffsetFactor,K.polygonOffsetUnits),K.alphaToCoverage===!0?ve(r.SAMPLE_ALPHA_TO_COVERAGE):Ce(r.SAMPLE_ALPHA_TO_COVERAGE)}function lt(K){X!==K&&(K?r.frontFace(r.CW):r.frontFace(r.CCW),X=K)}function ot(K){K!==XM?(ve(r.CULL_FACE),K!==Q&&(K===P_?r.cullFace(r.BACK):K===WM?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Ce(r.CULL_FACE),Q=K}function Pt(K){K!==se&&(H&&r.lineWidth(K),se=K)}function Zt(K,Ne,xe){K?(ve(r.POLYGON_OFFSET_FILL),(k!==Ne||W!==xe)&&(k=Ne,W=xe,f.getReversed()&&(Ne=-Ne),r.polygonOffset(Ne,xe))):Ce(r.POLYGON_OFFSET_FILL)}function ze(K){K?ve(r.SCISSOR_TEST):Ce(r.SCISSOR_TEST)}function dt(K){K===void 0&&(K=r.TEXTURE0+B-1),ie!==K&&(r.activeTexture(K),ie=K)}function q(K,Ne,xe){xe===void 0&&(ie===null?xe=r.TEXTURE0+B-1:xe=ie);let Ie=U[xe];Ie===void 0&&(Ie={type:void 0,texture:void 0},U[xe]=Ie),(Ie.type!==K||Ie.texture!==Ne)&&(ie!==xe&&(r.activeTexture(xe),ie=xe),r.bindTexture(K,Ne||ne[K]),Ie.type=K,Ie.texture=Ne)}function Et(){const K=U[ie];K!==void 0&&K.type!==void 0&&(r.bindTexture(K.type,null),K.type=void 0,K.texture=void 0)}function wt(){try{r.compressedTexImage2D(...arguments)}catch(K){zt("WebGLState:",K)}}function z(){try{r.compressedTexImage3D(...arguments)}catch(K){zt("WebGLState:",K)}}function T(){try{r.texSubImage2D(...arguments)}catch(K){zt("WebGLState:",K)}}function $(){try{r.texSubImage3D(...arguments)}catch(K){zt("WebGLState:",K)}}function ce(){try{r.compressedTexSubImage2D(...arguments)}catch(K){zt("WebGLState:",K)}}function me(){try{r.compressedTexSubImage3D(...arguments)}catch(K){zt("WebGLState:",K)}}function we(){try{r.texStorage2D(...arguments)}catch(K){zt("WebGLState:",K)}}function Le(){try{r.texStorage3D(...arguments)}catch(K){zt("WebGLState:",K)}}function ge(){try{r.texImage2D(...arguments)}catch(K){zt("WebGLState:",K)}}function Z(){try{r.texImage3D(...arguments)}catch(K){zt("WebGLState:",K)}}function Me(K){return v[K]!==void 0?v[K]:r.getParameter(K)}function Pe(K,Ne){v[K]!==Ne&&(r.pixelStorei(K,Ne),v[K]=Ne)}function Ue(K){be.equals(K)===!1&&(r.scissor(K.x,K.y,K.z,K.w),be.copy(K))}function De(K){Re.equals(K)===!1&&(r.viewport(K.x,K.y,K.z,K.w),Re.copy(K))}function Ke(K,Ne){let xe=h.get(Ne);xe===void 0&&(xe=new WeakMap,h.set(Ne,xe));let Ie=xe.get(K);Ie===void 0&&(Ie=r.getUniformBlockIndex(Ne,K.name),xe.set(K,Ie))}function it(K,Ne){const Ie=h.get(Ne).get(K);m.get(Ne)!==Ie&&(r.uniformBlockBinding(Ne,Ie,K.__bindingPointIndex),m.set(Ne,Ie))}function ut(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),f.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),r.pixelStorei(r.PACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.pixelStorei(r.PACK_ROW_LENGTH,0),r.pixelStorei(r.PACK_SKIP_PIXELS,0),r.pixelStorei(r.PACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_ROW_LENGTH,0),r.pixelStorei(r.UNPACK_IMAGE_HEIGHT,0),r.pixelStorei(r.UNPACK_SKIP_PIXELS,0),r.pixelStorei(r.UNPACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_SKIP_IMAGES,0),_={},v={},ie=null,U={},g={},x=new WeakMap,M=[],R=null,y=!1,S=null,O=null,D=null,w=null,P=null,N=null,I=null,E=new Lt(0,0,0),F=0,G=!1,X=null,Q=null,se=null,k=null,W=null,be.set(0,0,r.canvas.width,r.canvas.height),Re.set(0,0,r.canvas.width,r.canvas.height),c.reset(),f.reset(),p.reset()}return{buffers:{color:c,depth:f,stencil:p},enable:ve,disable:Ce,bindFramebuffer:nt,drawBuffers:Se,useProgram:Ge,setBlending:rt,setMaterial:xt,setFlipSided:lt,setCullFace:ot,setLineWidth:Pt,setPolygonOffset:Zt,setScissorTest:ze,activeTexture:dt,bindTexture:q,unbindTexture:Et,compressedTexImage2D:wt,compressedTexImage3D:z,texImage2D:ge,texImage3D:Z,pixelStorei:Pe,getParameter:Me,updateUBOMapping:Ke,uniformBlockBinding:it,texStorage2D:we,texStorage3D:Le,texSubImage2D:T,texSubImage3D:$,compressedTexSubImage2D:ce,compressedTexSubImage3D:me,scissor:Ue,viewport:De,reset:ut}}function x2(r,e,i,s,l,c,f){const p=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,m=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new st,_=new WeakMap,v=new Set;let g;const x=new WeakMap;let M=!1;try{M=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function R(z,T){return M?new OffscreenCanvas(z,T):fu("canvas")}function y(z,T,$){let ce=1;const me=wt(z);if((me.width>$||me.height>$)&&(ce=$/Math.max(me.width,me.height)),ce<1)if(typeof HTMLImageElement<"u"&&z instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&z instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&z instanceof ImageBitmap||typeof VideoFrame<"u"&&z instanceof VideoFrame){const we=Math.floor(ce*me.width),Le=Math.floor(ce*me.height);g===void 0&&(g=R(we,Le));const ge=T?R(we,Le):g;return ge.width=we,ge.height=Le,ge.getContext("2d").drawImage(z,0,0,we,Le),ft("WebGLRenderer: Texture has been resized from ("+me.width+"x"+me.height+") to ("+we+"x"+Le+")."),ge}else return"data"in z&&ft("WebGLRenderer: Image in DataTexture is too big ("+me.width+"x"+me.height+")."),z;return z}function S(z){return z.generateMipmaps}function O(z){r.generateMipmap(z)}function D(z){return z.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:z.isWebGL3DRenderTarget?r.TEXTURE_3D:z.isWebGLArrayRenderTarget||z.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function w(z,T,$,ce,me,we=!1){if(z!==null){if(r[z]!==void 0)return r[z];ft("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+z+"'")}let Le;ce&&(Le=e.get("EXT_texture_norm16"),Le||ft("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ge=T;if(T===r.RED&&($===r.FLOAT&&(ge=r.R32F),$===r.HALF_FLOAT&&(ge=r.R16F),$===r.UNSIGNED_BYTE&&(ge=r.R8),$===r.UNSIGNED_SHORT&&Le&&(ge=Le.R16_EXT),$===r.SHORT&&Le&&(ge=Le.R16_SNORM_EXT)),T===r.RED_INTEGER&&($===r.UNSIGNED_BYTE&&(ge=r.R8UI),$===r.UNSIGNED_SHORT&&(ge=r.R16UI),$===r.UNSIGNED_INT&&(ge=r.R32UI),$===r.BYTE&&(ge=r.R8I),$===r.SHORT&&(ge=r.R16I),$===r.INT&&(ge=r.R32I)),T===r.RG&&($===r.FLOAT&&(ge=r.RG32F),$===r.HALF_FLOAT&&(ge=r.RG16F),$===r.UNSIGNED_BYTE&&(ge=r.RG8),$===r.UNSIGNED_SHORT&&Le&&(ge=Le.RG16_EXT),$===r.SHORT&&Le&&(ge=Le.RG16_SNORM_EXT)),T===r.RG_INTEGER&&($===r.UNSIGNED_BYTE&&(ge=r.RG8UI),$===r.UNSIGNED_SHORT&&(ge=r.RG16UI),$===r.UNSIGNED_INT&&(ge=r.RG32UI),$===r.BYTE&&(ge=r.RG8I),$===r.SHORT&&(ge=r.RG16I),$===r.INT&&(ge=r.RG32I)),T===r.RGB_INTEGER&&($===r.UNSIGNED_BYTE&&(ge=r.RGB8UI),$===r.UNSIGNED_SHORT&&(ge=r.RGB16UI),$===r.UNSIGNED_INT&&(ge=r.RGB32UI),$===r.BYTE&&(ge=r.RGB8I),$===r.SHORT&&(ge=r.RGB16I),$===r.INT&&(ge=r.RGB32I)),T===r.RGBA_INTEGER&&($===r.UNSIGNED_BYTE&&(ge=r.RGBA8UI),$===r.UNSIGNED_SHORT&&(ge=r.RGBA16UI),$===r.UNSIGNED_INT&&(ge=r.RGBA32UI),$===r.BYTE&&(ge=r.RGBA8I),$===r.SHORT&&(ge=r.RGBA16I),$===r.INT&&(ge=r.RGBA32I)),T===r.RGB&&($===r.UNSIGNED_SHORT&&Le&&(ge=Le.RGB16_EXT),$===r.SHORT&&Le&&(ge=Le.RGB16_SNORM_EXT),$===r.UNSIGNED_INT_5_9_9_9_REV&&(ge=r.RGB9_E5),$===r.UNSIGNED_INT_10F_11F_11F_REV&&(ge=r.R11F_G11F_B10F)),T===r.RGBA){const Z=we?cu:Dt.getTransfer(me);$===r.FLOAT&&(ge=r.RGBA32F),$===r.HALF_FLOAT&&(ge=r.RGBA16F),$===r.UNSIGNED_BYTE&&(ge=Z===Gt?r.SRGB8_ALPHA8:r.RGBA8),$===r.UNSIGNED_SHORT&&Le&&(ge=Le.RGBA16_EXT),$===r.SHORT&&Le&&(ge=Le.RGBA16_SNORM_EXT),$===r.UNSIGNED_SHORT_4_4_4_4&&(ge=r.RGBA4),$===r.UNSIGNED_SHORT_5_5_5_1&&(ge=r.RGB5_A1)}return(ge===r.R16F||ge===r.R32F||ge===r.RG16F||ge===r.RG32F||ge===r.RGBA16F||ge===r.RGBA32F)&&e.get("EXT_color_buffer_float"),ge}function P(z,T){let $;return z?T===null||T===sa||T===sl?$=r.DEPTH24_STENCIL8:T===ii?$=r.DEPTH32F_STENCIL8:T===al&&($=r.DEPTH24_STENCIL8,ft("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===sa||T===sl?$=r.DEPTH_COMPONENT24:T===ii?$=r.DEPTH_COMPONENT32F:T===al&&($=r.DEPTH_COMPONENT16),$}function N(z,T){return S(z)===!0||z.isFramebufferTexture&&z.minFilter!==fn&&z.minFilter!==Un?Math.log2(Math.max(T.width,T.height))+1:z.mipmaps!==void 0&&z.mipmaps.length>0?z.mipmaps.length:z.isCompressedTexture&&Array.isArray(z.image)?T.mipmaps.length:1}function I(z){const T=z.target;T.removeEventListener("dispose",I),F(T),T.isVideoTexture&&_.delete(T),T.isHTMLTexture&&v.delete(T)}function E(z){const T=z.target;T.removeEventListener("dispose",E),X(T)}function F(z){const T=s.get(z);if(T.__webglInit===void 0)return;const $=z.source,ce=x.get($);if(ce){const me=ce[T.__cacheKey];me.usedTimes--,me.usedTimes===0&&G(z),Object.keys(ce).length===0&&x.delete($)}s.remove(z)}function G(z){const T=s.get(z);r.deleteTexture(T.__webglTexture);const $=z.source,ce=x.get($);delete ce[T.__cacheKey],f.memory.textures--}function X(z){const T=s.get(z);if(z.depthTexture&&(z.depthTexture.dispose(),s.remove(z.depthTexture)),z.isWebGLCubeRenderTarget)for(let ce=0;ce<6;ce++){if(Array.isArray(T.__webglFramebuffer[ce]))for(let me=0;me<T.__webglFramebuffer[ce].length;me++)r.deleteFramebuffer(T.__webglFramebuffer[ce][me]);else r.deleteFramebuffer(T.__webglFramebuffer[ce]);T.__webglDepthbuffer&&r.deleteRenderbuffer(T.__webglDepthbuffer[ce])}else{if(Array.isArray(T.__webglFramebuffer))for(let ce=0;ce<T.__webglFramebuffer.length;ce++)r.deleteFramebuffer(T.__webglFramebuffer[ce]);else r.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&r.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&r.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let ce=0;ce<T.__webglColorRenderbuffer.length;ce++)T.__webglColorRenderbuffer[ce]&&r.deleteRenderbuffer(T.__webglColorRenderbuffer[ce]);T.__webglDepthRenderbuffer&&r.deleteRenderbuffer(T.__webglDepthRenderbuffer)}const $=z.textures;for(let ce=0,me=$.length;ce<me;ce++){const we=s.get($[ce]);we.__webglTexture&&(r.deleteTexture(we.__webglTexture),f.memory.textures--),s.remove($[ce])}s.remove(z)}let Q=0;function se(){Q=0}function k(){return Q}function W(z){Q=z}function B(){const z=Q;return z>=l.maxTextures&&ft("WebGLTextures: Trying to use "+(z+1)+" texture units while this GPU supports only "+l.maxTextures),Q+=1,z}function H(z){const T=[];return T.push(z.wrapS),T.push(z.wrapT),T.push(z.wrapR||0),T.push(z.magFilter),T.push(z.minFilter),T.push(z.anisotropy),T.push(z.internalFormat),T.push(z.format),T.push(z.type),T.push(z.generateMipmaps),T.push(z.premultiplyAlpha),T.push(z.flipY),T.push(z.unpackAlignment),T.push(z.colorSpace),T.join()}function le(z,T){const $=s.get(z);if(z.isVideoTexture&&q(z),z.isRenderTargetTexture===!1&&z.isExternalTexture!==!0&&z.version>0&&$.__version!==z.version){const ce=z.image;if(ce===null)ft("WebGLRenderer: Texture marked for update but no image data found.");else if(ce.complete===!1)ft("WebGLRenderer: Texture marked for update but image is incomplete");else{Ce($,z,T);return}}else z.isExternalTexture&&($.__webglTexture=z.sourceTexture?z.sourceTexture:null);i.bindTexture(r.TEXTURE_2D,$.__webglTexture,r.TEXTURE0+T)}function te(z,T){const $=s.get(z);if(z.isRenderTargetTexture===!1&&z.version>0&&$.__version!==z.version){Ce($,z,T);return}else z.isExternalTexture&&($.__webglTexture=z.sourceTexture?z.sourceTexture:null);i.bindTexture(r.TEXTURE_2D_ARRAY,$.__webglTexture,r.TEXTURE0+T)}function ie(z,T){const $=s.get(z);if(z.isRenderTargetTexture===!1&&z.version>0&&$.__version!==z.version){Ce($,z,T);return}i.bindTexture(r.TEXTURE_3D,$.__webglTexture,r.TEXTURE0+T)}function U(z,T){const $=s.get(z);if(z.isCubeDepthTexture!==!0&&z.version>0&&$.__version!==z.version){nt($,z,T);return}i.bindTexture(r.TEXTURE_CUBE_MAP,$.__webglTexture,r.TEXTURE0+T)}const J={[Nh]:r.REPEAT,[ki]:r.CLAMP_TO_EDGE,[Dh]:r.MIRRORED_REPEAT},he={[fn]:r.NEAREST,[hb]:r.NEAREST_MIPMAP_NEAREST,[bc]:r.NEAREST_MIPMAP_LINEAR,[Un]:r.LINEAR,[Fd]:r.LINEAR_MIPMAP_NEAREST,[zs]:r.LINEAR_MIPMAP_LINEAR},be={[_b]:r.NEVER,[Mb]:r.ALWAYS,[vb]:r.LESS,[Rp]:r.LEQUAL,[xb]:r.EQUAL,[wp]:r.GEQUAL,[Sb]:r.GREATER,[yb]:r.NOTEQUAL};function Re(z,T){if(T.type===ii&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===Un||T.magFilter===Fd||T.magFilter===bc||T.magFilter===zs||T.minFilter===Un||T.minFilter===Fd||T.minFilter===bc||T.minFilter===zs)&&ft("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(z,r.TEXTURE_WRAP_S,J[T.wrapS]),r.texParameteri(z,r.TEXTURE_WRAP_T,J[T.wrapT]),(z===r.TEXTURE_3D||z===r.TEXTURE_2D_ARRAY)&&r.texParameteri(z,r.TEXTURE_WRAP_R,J[T.wrapR]),r.texParameteri(z,r.TEXTURE_MAG_FILTER,he[T.magFilter]),r.texParameteri(z,r.TEXTURE_MIN_FILTER,he[T.minFilter]),T.compareFunction&&(r.texParameteri(z,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(z,r.TEXTURE_COMPARE_FUNC,be[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===fn||T.minFilter!==bc&&T.minFilter!==zs||T.type===ii&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||s.get(T).__currentAnisotropy){const $=e.get("EXT_texture_filter_anisotropic");r.texParameterf(z,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,l.getMaxAnisotropy())),s.get(T).__currentAnisotropy=T.anisotropy}}}function Oe(z,T){let $=!1;z.__webglInit===void 0&&(z.__webglInit=!0,T.addEventListener("dispose",I));const ce=T.source;let me=x.get(ce);me===void 0&&(me={},x.set(ce,me));const we=H(T);if(we!==z.__cacheKey){me[we]===void 0&&(me[we]={texture:r.createTexture(),usedTimes:0},f.memory.textures++,$=!0),me[we].usedTimes++;const Le=me[z.__cacheKey];Le!==void 0&&(me[z.__cacheKey].usedTimes--,Le.usedTimes===0&&G(T)),z.__cacheKey=we,z.__webglTexture=me[we].texture}return $}function ne(z,T,$){return Math.floor(Math.floor(z/$)/T)}function ve(z,T,$,ce){const we=z.updateRanges;if(we.length===0)i.texSubImage2D(r.TEXTURE_2D,0,0,0,T.width,T.height,$,ce,T.data);else{we.sort((Pe,Ue)=>Pe.start-Ue.start);let Le=0;for(let Pe=1;Pe<we.length;Pe++){const Ue=we[Le],De=we[Pe],Ke=Ue.start+Ue.count,it=ne(De.start,T.width,4),ut=ne(Ue.start,T.width,4);De.start<=Ke+1&&it===ut&&ne(De.start+De.count-1,T.width,4)===it?Ue.count=Math.max(Ue.count,De.start+De.count-Ue.start):(++Le,we[Le]=De)}we.length=Le+1;const ge=i.getParameter(r.UNPACK_ROW_LENGTH),Z=i.getParameter(r.UNPACK_SKIP_PIXELS),Me=i.getParameter(r.UNPACK_SKIP_ROWS);i.pixelStorei(r.UNPACK_ROW_LENGTH,T.width);for(let Pe=0,Ue=we.length;Pe<Ue;Pe++){const De=we[Pe],Ke=Math.floor(De.start/4),it=Math.ceil(De.count/4),ut=Ke%T.width,K=Math.floor(Ke/T.width),Ne=it,xe=1;i.pixelStorei(r.UNPACK_SKIP_PIXELS,ut),i.pixelStorei(r.UNPACK_SKIP_ROWS,K),i.texSubImage2D(r.TEXTURE_2D,0,ut,K,Ne,xe,$,ce,T.data)}z.clearUpdateRanges(),i.pixelStorei(r.UNPACK_ROW_LENGTH,ge),i.pixelStorei(r.UNPACK_SKIP_PIXELS,Z),i.pixelStorei(r.UNPACK_SKIP_ROWS,Me)}}function Ce(z,T,$){let ce=r.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ce=r.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ce=r.TEXTURE_3D);const me=Oe(z,T),we=T.source;i.bindTexture(ce,z.__webglTexture,r.TEXTURE0+$);const Le=s.get(we);if(we.version!==Le.__version||me===!0){if(i.activeTexture(r.TEXTURE0+$),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){const xe=Dt.getPrimaries(Dt.workingColorSpace),Ie=T.colorSpace===ds?null:Dt.getPrimaries(T.colorSpace),He=T.colorSpace===ds||xe===Ie?r.NONE:r.BROWSER_DEFAULT_WEBGL;i.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,He)}i.pixelStorei(r.UNPACK_ALIGNMENT,T.unpackAlignment);let Z=y(T.image,!1,l.maxTextureSize);Z=Et(T,Z);const Me=c.convert(T.format,T.colorSpace),Pe=c.convert(T.type);let Ue=w(T.internalFormat,Me,Pe,T.normalized,T.colorSpace,T.isVideoTexture);Re(ce,T);let De;const Ke=T.mipmaps,it=T.isVideoTexture!==!0,ut=Le.__version===void 0||me===!0,K=we.dataReady,Ne=N(T,Z);if(T.isDepthTexture)Ue=P(T.format===Hs,T.type),ut&&(it?i.texStorage2D(r.TEXTURE_2D,1,Ue,Z.width,Z.height):i.texImage2D(r.TEXTURE_2D,0,Ue,Z.width,Z.height,0,Me,Pe,null));else if(T.isDataTexture)if(Ke.length>0){it&&ut&&i.texStorage2D(r.TEXTURE_2D,Ne,Ue,Ke[0].width,Ke[0].height);for(let xe=0,Ie=Ke.length;xe<Ie;xe++)De=Ke[xe],it?K&&i.texSubImage2D(r.TEXTURE_2D,xe,0,0,De.width,De.height,Me,Pe,De.data):i.texImage2D(r.TEXTURE_2D,xe,Ue,De.width,De.height,0,Me,Pe,De.data);T.generateMipmaps=!1}else it?(ut&&i.texStorage2D(r.TEXTURE_2D,Ne,Ue,Z.width,Z.height),K&&ve(T,Z,Me,Pe)):i.texImage2D(r.TEXTURE_2D,0,Ue,Z.width,Z.height,0,Me,Pe,Z.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){it&&ut&&i.texStorage3D(r.TEXTURE_2D_ARRAY,Ne,Ue,Ke[0].width,Ke[0].height,Z.depth);for(let xe=0,Ie=Ke.length;xe<Ie;xe++)if(De=Ke[xe],T.format!==jn)if(Me!==null)if(it){if(K)if(T.layerUpdates.size>0){const He=hv(De.width,De.height,T.format,T.type);for(const Ae of T.layerUpdates){const $e=De.data.subarray(Ae*He/De.data.BYTES_PER_ELEMENT,(Ae+1)*He/De.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,xe,0,0,Ae,De.width,De.height,1,Me,$e)}}else i.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,xe,0,0,0,De.width,De.height,Z.depth,Me,De.data)}else i.compressedTexImage3D(r.TEXTURE_2D_ARRAY,xe,Ue,De.width,De.height,Z.depth,0,De.data,0,0);else ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else it?K&&i.texSubImage3D(r.TEXTURE_2D_ARRAY,xe,0,0,0,De.width,De.height,Z.depth,Me,Pe,De.data):i.texImage3D(r.TEXTURE_2D_ARRAY,xe,Ue,De.width,De.height,Z.depth,0,Me,Pe,De.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{it&&ut&&i.texStorage2D(r.TEXTURE_2D,Ne,Ue,Ke[0].width,Ke[0].height);for(let xe=0,Ie=Ke.length;xe<Ie;xe++)De=Ke[xe],T.format!==jn?Me!==null?it?K&&i.compressedTexSubImage2D(r.TEXTURE_2D,xe,0,0,De.width,De.height,Me,De.data):i.compressedTexImage2D(r.TEXTURE_2D,xe,Ue,De.width,De.height,0,De.data):ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?K&&i.texSubImage2D(r.TEXTURE_2D,xe,0,0,De.width,De.height,Me,Pe,De.data):i.texImage2D(r.TEXTURE_2D,xe,Ue,De.width,De.height,0,Me,Pe,De.data)}else if(T.isDataArrayTexture)if(it){if(ut&&i.texStorage3D(r.TEXTURE_2D_ARRAY,Ne,Ue,Z.width,Z.height,Z.depth),K)if(T.layerUpdates.size>0){const xe=hv(Z.width,Z.height,T.format,T.type);for(const Ie of T.layerUpdates){const He=Z.data.subarray(Ie*xe/Z.data.BYTES_PER_ELEMENT,(Ie+1)*xe/Z.data.BYTES_PER_ELEMENT);i.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,Ie,Z.width,Z.height,1,Me,Pe,He)}T.clearLayerUpdates()}else i.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,Me,Pe,Z.data)}else i.texImage3D(r.TEXTURE_2D_ARRAY,0,Ue,Z.width,Z.height,Z.depth,0,Me,Pe,Z.data);else if(T.isData3DTexture)it?(ut&&i.texStorage3D(r.TEXTURE_3D,Ne,Ue,Z.width,Z.height,Z.depth),K&&i.texSubImage3D(r.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,Me,Pe,Z.data)):i.texImage3D(r.TEXTURE_3D,0,Ue,Z.width,Z.height,Z.depth,0,Me,Pe,Z.data);else if(T.isFramebufferTexture){if(ut)if(it)i.texStorage2D(r.TEXTURE_2D,Ne,Ue,Z.width,Z.height);else{let xe=Z.width,Ie=Z.height;for(let He=0;He<Ne;He++)i.texImage2D(r.TEXTURE_2D,He,Ue,xe,Ie,0,Me,Pe,null),xe>>=1,Ie>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in r){const xe=r.canvas;if(xe.hasAttribute("layoutsubtree")||xe.setAttribute("layoutsubtree","true"),Z.parentNode!==xe){xe.appendChild(Z),v.add(T),xe.onpaint=Ie=>{const He=Ie.changedElements;for(const Ae of v)He.includes(Ae.image)&&(Ae.needsUpdate=!0)},xe.requestPaint();return}if(r.texElementImage2D.length===3)r.texElementImage2D(r.TEXTURE_2D,r.RGBA8,Z);else{const He=r.RGBA,Ae=r.RGBA,$e=r.UNSIGNED_BYTE;r.texElementImage2D(r.TEXTURE_2D,0,He,Ae,$e,Z)}r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)}}else if(Ke.length>0){if(it&&ut){const xe=wt(Ke[0]);i.texStorage2D(r.TEXTURE_2D,Ne,Ue,xe.width,xe.height)}for(let xe=0,Ie=Ke.length;xe<Ie;xe++)De=Ke[xe],it?K&&i.texSubImage2D(r.TEXTURE_2D,xe,0,0,Me,Pe,De):i.texImage2D(r.TEXTURE_2D,xe,Ue,Me,Pe,De);T.generateMipmaps=!1}else if(it){if(ut){const xe=wt(Z);i.texStorage2D(r.TEXTURE_2D,Ne,Ue,xe.width,xe.height)}K&&i.texSubImage2D(r.TEXTURE_2D,0,0,0,Me,Pe,Z)}else i.texImage2D(r.TEXTURE_2D,0,Ue,Me,Pe,Z);S(T)&&O(ce),Le.__version=we.version,T.onUpdate&&T.onUpdate(T)}z.__version=T.version}function nt(z,T,$){if(T.image.length!==6)return;const ce=Oe(z,T),me=T.source;i.bindTexture(r.TEXTURE_CUBE_MAP,z.__webglTexture,r.TEXTURE0+$);const we=s.get(me);if(me.version!==we.__version||ce===!0){i.activeTexture(r.TEXTURE0+$);const Le=Dt.getPrimaries(Dt.workingColorSpace),ge=T.colorSpace===ds?null:Dt.getPrimaries(T.colorSpace),Z=T.colorSpace===ds||Le===ge?r.NONE:r.BROWSER_DEFAULT_WEBGL;i.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(r.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);const Me=T.isCompressedTexture||T.image[0].isCompressedTexture,Pe=T.image[0]&&T.image[0].isDataTexture,Ue=[];for(let Ae=0;Ae<6;Ae++)!Me&&!Pe?Ue[Ae]=y(T.image[Ae],!0,l.maxCubemapSize):Ue[Ae]=Pe?T.image[Ae].image:T.image[Ae],Ue[Ae]=Et(T,Ue[Ae]);const De=Ue[0],Ke=c.convert(T.format,T.colorSpace),it=c.convert(T.type),ut=w(T.internalFormat,Ke,it,T.normalized,T.colorSpace),K=T.isVideoTexture!==!0,Ne=we.__version===void 0||ce===!0,xe=me.dataReady;let Ie=N(T,De);Re(r.TEXTURE_CUBE_MAP,T);let He;if(Me){K&&Ne&&i.texStorage2D(r.TEXTURE_CUBE_MAP,Ie,ut,De.width,De.height);for(let Ae=0;Ae<6;Ae++){He=Ue[Ae].mipmaps;for(let $e=0;$e<He.length;$e++){const je=He[$e];T.format!==jn?Ke!==null?K?xe&&i.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,$e,0,0,je.width,je.height,Ke,je.data):i.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,$e,ut,je.width,je.height,0,je.data):ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):K?xe&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,$e,0,0,je.width,je.height,Ke,it,je.data):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,$e,ut,je.width,je.height,0,Ke,it,je.data)}}}else{if(He=T.mipmaps,K&&Ne){He.length>0&&Ie++;const Ae=wt(Ue[0]);i.texStorage2D(r.TEXTURE_CUBE_MAP,Ie,ut,Ae.width,Ae.height)}for(let Ae=0;Ae<6;Ae++)if(Pe){K?xe&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,Ue[Ae].width,Ue[Ae].height,Ke,it,Ue[Ae].data):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,ut,Ue[Ae].width,Ue[Ae].height,0,Ke,it,Ue[Ae].data);for(let $e=0;$e<He.length;$e++){const Vt=He[$e].image[Ae].image;K?xe&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,$e+1,0,0,Vt.width,Vt.height,Ke,it,Vt.data):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,$e+1,ut,Vt.width,Vt.height,0,Ke,it,Vt.data)}}else{K?xe&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,Ke,it,Ue[Ae]):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,ut,Ke,it,Ue[Ae]);for(let $e=0;$e<He.length;$e++){const je=He[$e];K?xe&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,$e+1,0,0,Ke,it,je.image[Ae]):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,$e+1,ut,Ke,it,je.image[Ae])}}}S(T)&&O(r.TEXTURE_CUBE_MAP),we.__version=me.version,T.onUpdate&&T.onUpdate(T)}z.__version=T.version}function Se(z,T,$,ce,me,we){const Le=c.convert($.format,$.colorSpace),ge=c.convert($.type),Z=w($.internalFormat,Le,ge,$.normalized,$.colorSpace),Me=s.get(T),Pe=s.get($);if(Pe.__renderTarget=T,!Me.__hasExternalTextures){const Ue=Math.max(1,T.width>>we),De=Math.max(1,T.height>>we);me===r.TEXTURE_3D||me===r.TEXTURE_2D_ARRAY?i.texImage3D(me,we,Z,Ue,De,T.depth,0,Le,ge,null):i.texImage2D(me,we,Z,Ue,De,0,Le,ge,null)}i.bindFramebuffer(r.FRAMEBUFFER,z),dt(T)?p.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,ce,me,Pe.__webglTexture,0,ze(T)):(me===r.TEXTURE_2D||me>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&me<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,ce,me,Pe.__webglTexture,we),i.bindFramebuffer(r.FRAMEBUFFER,null)}function Ge(z,T,$){if(r.bindRenderbuffer(r.RENDERBUFFER,z),T.depthBuffer){const ce=T.depthTexture,me=ce&&ce.isDepthTexture?ce.type:null,we=P(T.stencilBuffer,me),Le=T.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;dt(T)?p.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,ze(T),we,T.width,T.height):$?r.renderbufferStorageMultisample(r.RENDERBUFFER,ze(T),we,T.width,T.height):r.renderbufferStorage(r.RENDERBUFFER,we,T.width,T.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,Le,r.RENDERBUFFER,z)}else{const ce=T.textures;for(let me=0;me<ce.length;me++){const we=ce[me],Le=c.convert(we.format,we.colorSpace),ge=c.convert(we.type),Z=w(we.internalFormat,Le,ge,we.normalized,we.colorSpace);dt(T)?p.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,ze(T),Z,T.width,T.height):$?r.renderbufferStorageMultisample(r.RENDERBUFFER,ze(T),Z,T.width,T.height):r.renderbufferStorage(r.RENDERBUFFER,Z,T.width,T.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function _t(z,T,$){const ce=T.isWebGLCubeRenderTarget===!0;if(i.bindFramebuffer(r.FRAMEBUFFER,z),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const me=s.get(T.depthTexture);if(me.__renderTarget=T,(!me.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),ce){if(me.__webglInit===void 0&&(me.__webglInit=!0,T.depthTexture.addEventListener("dispose",I)),me.__webglTexture===void 0){me.__webglTexture=r.createTexture(),i.bindTexture(r.TEXTURE_CUBE_MAP,me.__webglTexture),Re(r.TEXTURE_CUBE_MAP,T.depthTexture);const Me=c.convert(T.depthTexture.format),Pe=c.convert(T.depthTexture.type);let Ue;T.depthTexture.format===La?Ue=r.DEPTH_COMPONENT24:T.depthTexture.format===Hs&&(Ue=r.DEPTH24_STENCIL8);for(let De=0;De<6;De++)r.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+De,0,Ue,T.width,T.height,0,Me,Pe,null)}}else le(T.depthTexture,0);const we=me.__webglTexture,Le=ze(T),ge=ce?r.TEXTURE_CUBE_MAP_POSITIVE_X+$:r.TEXTURE_2D,Z=T.depthTexture.format===Hs?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;if(T.depthTexture.format===La)dt(T)?p.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Z,ge,we,0,Le):r.framebufferTexture2D(r.FRAMEBUFFER,Z,ge,we,0);else if(T.depthTexture.format===Hs)dt(T)?p.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Z,ge,we,0,Le):r.framebufferTexture2D(r.FRAMEBUFFER,Z,ge,we,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Je(z){const T=s.get(z),$=z.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==z.depthTexture){const ce=z.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ce){const me=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ce.removeEventListener("dispose",me)};ce.addEventListener("dispose",me),T.__depthDisposeCallback=me}T.__boundDepthTexture=ce}if(z.depthTexture&&!T.__autoAllocateDepthBuffer)if($)for(let ce=0;ce<6;ce++)_t(T.__webglFramebuffer[ce],z,ce);else{const ce=z.texture.mipmaps;ce&&ce.length>0?_t(T.__webglFramebuffer[0],z,0):_t(T.__webglFramebuffer,z,0)}else if($){T.__webglDepthbuffer=[];for(let ce=0;ce<6;ce++)if(i.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer[ce]),T.__webglDepthbuffer[ce]===void 0)T.__webglDepthbuffer[ce]=r.createRenderbuffer(),Ge(T.__webglDepthbuffer[ce],z,!1);else{const me=z.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,we=T.__webglDepthbuffer[ce];r.bindRenderbuffer(r.RENDERBUFFER,we),r.framebufferRenderbuffer(r.FRAMEBUFFER,me,r.RENDERBUFFER,we)}}else{const ce=z.texture.mipmaps;if(ce&&ce.length>0?i.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer[0]):i.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=r.createRenderbuffer(),Ge(T.__webglDepthbuffer,z,!1);else{const me=z.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,we=T.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,we),r.framebufferRenderbuffer(r.FRAMEBUFFER,me,r.RENDERBUFFER,we)}}i.bindFramebuffer(r.FRAMEBUFFER,null)}function rt(z,T,$){const ce=s.get(z);T!==void 0&&Se(ce.__webglFramebuffer,z,z.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),$!==void 0&&Je(z)}function xt(z){const T=z.texture,$=s.get(z),ce=s.get(T);z.addEventListener("dispose",E);const me=z.textures,we=z.isWebGLCubeRenderTarget===!0,Le=me.length>1;if(Le||(ce.__webglTexture===void 0&&(ce.__webglTexture=r.createTexture()),ce.__version=T.version,f.memory.textures++),we){$.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(T.mipmaps&&T.mipmaps.length>0){$.__webglFramebuffer[ge]=[];for(let Z=0;Z<T.mipmaps.length;Z++)$.__webglFramebuffer[ge][Z]=r.createFramebuffer()}else $.__webglFramebuffer[ge]=r.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){$.__webglFramebuffer=[];for(let ge=0;ge<T.mipmaps.length;ge++)$.__webglFramebuffer[ge]=r.createFramebuffer()}else $.__webglFramebuffer=r.createFramebuffer();if(Le)for(let ge=0,Z=me.length;ge<Z;ge++){const Me=s.get(me[ge]);Me.__webglTexture===void 0&&(Me.__webglTexture=r.createTexture(),f.memory.textures++)}if(z.samples>0&&dt(z)===!1){$.__webglMultisampledFramebuffer=r.createFramebuffer(),$.__webglColorRenderbuffer=[],i.bindFramebuffer(r.FRAMEBUFFER,$.__webglMultisampledFramebuffer);for(let ge=0;ge<me.length;ge++){const Z=me[ge];$.__webglColorRenderbuffer[ge]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,$.__webglColorRenderbuffer[ge]);const Me=c.convert(Z.format,Z.colorSpace),Pe=c.convert(Z.type),Ue=w(Z.internalFormat,Me,Pe,Z.normalized,Z.colorSpace,z.isXRRenderTarget===!0),De=ze(z);r.renderbufferStorageMultisample(r.RENDERBUFFER,De,Ue,z.width,z.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+ge,r.RENDERBUFFER,$.__webglColorRenderbuffer[ge])}r.bindRenderbuffer(r.RENDERBUFFER,null),z.depthBuffer&&($.__webglDepthRenderbuffer=r.createRenderbuffer(),Ge($.__webglDepthRenderbuffer,z,!0)),i.bindFramebuffer(r.FRAMEBUFFER,null)}}if(we){i.bindTexture(r.TEXTURE_CUBE_MAP,ce.__webglTexture),Re(r.TEXTURE_CUBE_MAP,T);for(let ge=0;ge<6;ge++)if(T.mipmaps&&T.mipmaps.length>0)for(let Z=0;Z<T.mipmaps.length;Z++)Se($.__webglFramebuffer[ge][Z],z,T,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Z);else Se($.__webglFramebuffer[ge],z,T,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);S(T)&&O(r.TEXTURE_CUBE_MAP),i.unbindTexture()}else if(Le){for(let ge=0,Z=me.length;ge<Z;ge++){const Me=me[ge],Pe=s.get(Me);let Ue=r.TEXTURE_2D;(z.isWebGL3DRenderTarget||z.isWebGLArrayRenderTarget)&&(Ue=z.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),i.bindTexture(Ue,Pe.__webglTexture),Re(Ue,Me),Se($.__webglFramebuffer,z,Me,r.COLOR_ATTACHMENT0+ge,Ue,0),S(Me)&&O(Ue)}i.unbindTexture()}else{let ge=r.TEXTURE_2D;if((z.isWebGL3DRenderTarget||z.isWebGLArrayRenderTarget)&&(ge=z.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),i.bindTexture(ge,ce.__webglTexture),Re(ge,T),T.mipmaps&&T.mipmaps.length>0)for(let Z=0;Z<T.mipmaps.length;Z++)Se($.__webglFramebuffer[Z],z,T,r.COLOR_ATTACHMENT0,ge,Z);else Se($.__webglFramebuffer,z,T,r.COLOR_ATTACHMENT0,ge,0);S(T)&&O(ge),i.unbindTexture()}z.depthBuffer&&Je(z)}function lt(z){const T=z.textures;for(let $=0,ce=T.length;$<ce;$++){const me=T[$];if(S(me)){const we=D(z),Le=s.get(me).__webglTexture;i.bindTexture(we,Le),O(we),i.unbindTexture()}}}const ot=[],Pt=[];function Zt(z){if(z.samples>0){if(dt(z)===!1){const T=z.textures,$=z.width,ce=z.height;let me=r.COLOR_BUFFER_BIT;const we=z.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,Le=s.get(z),ge=T.length>1;if(ge)for(let Me=0;Me<T.length;Me++)i.bindFramebuffer(r.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+Me,r.RENDERBUFFER,null),i.bindFramebuffer(r.FRAMEBUFFER,Le.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+Me,r.TEXTURE_2D,null,0);i.bindFramebuffer(r.READ_FRAMEBUFFER,Le.__webglMultisampledFramebuffer);const Z=z.texture.mipmaps;Z&&Z.length>0?i.bindFramebuffer(r.DRAW_FRAMEBUFFER,Le.__webglFramebuffer[0]):i.bindFramebuffer(r.DRAW_FRAMEBUFFER,Le.__webglFramebuffer);for(let Me=0;Me<T.length;Me++){if(z.resolveDepthBuffer&&(z.depthBuffer&&(me|=r.DEPTH_BUFFER_BIT),z.stencilBuffer&&z.resolveStencilBuffer&&(me|=r.STENCIL_BUFFER_BIT)),ge){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,Le.__webglColorRenderbuffer[Me]);const Pe=s.get(T[Me]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Pe,0)}r.blitFramebuffer(0,0,$,ce,0,0,$,ce,me,r.NEAREST),m===!0&&(ot.length=0,Pt.length=0,ot.push(r.COLOR_ATTACHMENT0+Me),z.depthBuffer&&z.storeMultisampledDepthBuffer===!1&&(ot.push(we),Pt.push(we),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,Pt)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,ot))}if(i.bindFramebuffer(r.READ_FRAMEBUFFER,null),i.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),ge)for(let Me=0;Me<T.length;Me++){i.bindFramebuffer(r.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+Me,r.RENDERBUFFER,Le.__webglColorRenderbuffer[Me]);const Pe=s.get(T[Me]).__webglTexture;i.bindFramebuffer(r.FRAMEBUFFER,Le.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+Me,r.TEXTURE_2D,Pe,0)}i.bindFramebuffer(r.DRAW_FRAMEBUFFER,Le.__webglMultisampledFramebuffer)}else if(z.depthBuffer&&z.storeMultisampledDepthBuffer===!1&&m){const T=z.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[T])}}}function ze(z){return Math.min(l.maxSamples,z.samples)}function dt(z){const T=s.get(z);return z.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function q(z){const T=f.render.frame;_.get(z)!==T&&(_.set(z,T),z.update())}function Et(z,T){const $=z.colorSpace,ce=z.format,me=z.type;return z.isCompressedTexture===!0||z.isVideoTexture===!0||$!==lu&&$!==ds&&(Dt.getTransfer($)===Gt?(ce!==jn||me!==Ni)&&ft("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):zt("WebGLTextures: Unsupported texture color space:",$)),T}function wt(z){return typeof HTMLImageElement<"u"&&z instanceof HTMLImageElement?(h.width=z.naturalWidth||z.width,h.height=z.naturalHeight||z.height):typeof VideoFrame<"u"&&z instanceof VideoFrame?(h.width=z.displayWidth,h.height=z.displayHeight):(h.width=z.width,h.height=z.height),h}this.allocateTextureUnit=B,this.resetTextureUnits=se,this.getTextureUnits=k,this.setTextureUnits=W,this.setTexture2D=le,this.setTexture2DArray=te,this.setTexture3D=ie,this.setTextureCube=U,this.rebindTextures=rt,this.setupRenderTarget=xt,this.updateRenderTargetMipmap=lt,this.updateMultisampleRenderTarget=Zt,this.setupDepthRenderbuffer=Je,this.setupFrameBufferTexture=Se,this.useMultisampledRTT=dt,this.isReversedDepthBuffer=function(){return i.buffers.depth.getReversed()}}function S2(r,e){function i(s,l=ds){let c;const f=Dt.getTransfer(l);if(s===Ni)return r.UNSIGNED_BYTE;if(s===Mp)return r.UNSIGNED_SHORT_4_4_4_4;if(s===bp)return r.UNSIGNED_SHORT_5_5_5_1;if(s===Sx)return r.UNSIGNED_INT_5_9_9_9_REV;if(s===yx)return r.UNSIGNED_INT_10F_11F_11F_REV;if(s===vx)return r.BYTE;if(s===xx)return r.SHORT;if(s===al)return r.UNSIGNED_SHORT;if(s===yp)return r.INT;if(s===sa)return r.UNSIGNED_INT;if(s===ii)return r.FLOAT;if(s===kn)return r.HALF_FLOAT;if(s===Mx)return r.ALPHA;if(s===bx)return r.RGB;if(s===jn)return r.RGBA;if(s===La)return r.DEPTH_COMPONENT;if(s===Hs)return r.DEPTH_STENCIL;if(s===Ex)return r.RED;if(s===Ep)return r.RED_INTEGER;if(s===Xs)return r.RG;if(s===Tp)return r.RG_INTEGER;if(s===Ap)return r.RGBA_INTEGER;if(s===eu||s===tu||s===nu||s===iu)if(f===Gt)if(c=e.get("WEBGL_compressed_texture_s3tc_srgb"),c!==null){if(s===eu)return c.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===tu)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===nu)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===iu)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(c=e.get("WEBGL_compressed_texture_s3tc"),c!==null){if(s===eu)return c.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===tu)return c.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===nu)return c.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===iu)return c.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===Lh||s===Uh||s===Oh||s===Ph)if(c=e.get("WEBGL_compressed_texture_pvrtc"),c!==null){if(s===Lh)return c.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===Uh)return c.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===Oh)return c.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===Ph)return c.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===Ih||s===Fh||s===Bh||s===zh||s===Hh||s===ru||s===kh)if(c=e.get("WEBGL_compressed_texture_etc"),c!==null){if(s===Ih||s===Fh)return f===Gt?c.COMPRESSED_SRGB8_ETC2:c.COMPRESSED_RGB8_ETC2;if(s===Bh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:c.COMPRESSED_RGBA8_ETC2_EAC;if(s===zh)return c.COMPRESSED_R11_EAC;if(s===Hh)return c.COMPRESSED_SIGNED_R11_EAC;if(s===ru)return c.COMPRESSED_RG11_EAC;if(s===kh)return c.COMPRESSED_SIGNED_RG11_EAC}else return null;if(s===Vh||s===Gh||s===Xh||s===Wh||s===qh||s===Yh||s===jh||s===Kh||s===Zh||s===Qh||s===Jh||s===$h||s===ep||s===tp)if(c=e.get("WEBGL_compressed_texture_astc"),c!==null){if(s===Vh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:c.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===Gh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:c.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===Xh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:c.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===Wh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:c.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===qh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:c.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===Yh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:c.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===jh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:c.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===Kh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:c.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===Zh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:c.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===Qh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:c.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===Jh)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:c.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===$h)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:c.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===ep)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:c.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===tp)return f===Gt?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:c.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===np||s===ip||s===ap)if(c=e.get("EXT_texture_compression_bptc"),c!==null){if(s===np)return f===Gt?c.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:c.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===ip)return c.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===ap)return c.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===sp||s===rp||s===ou||s===op)if(c=e.get("EXT_texture_compression_rgtc"),c!==null){if(s===sp)return c.COMPRESSED_RED_RGTC1_EXT;if(s===rp)return c.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===ou)return c.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===op)return c.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===sl?r.UNSIGNED_INT_24_8:r[s]!==void 0?r[s]:null}return{convert:i}}const y2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,M2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class b2{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,i){if(this.texture===null){const s=new Ox(e.texture);(e.depthNear!==i.depthNear||e.depthFar!==i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const i=e.cameras[0].viewport,s=new Rn({vertexShader:y2,fragmentShader:M2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new Gi(new xu(20,20),s)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class E2 extends qs{constructor(e,i){super();const s=this;let l=null,c=1,f=null,p="local-floor",m=1,h=null,_=null,v=null,g=null,x=null,M=null;const R=typeof XRWebGLBinding<"u",y=new b2,S={},O=i.getContextAttributes();let D=null,w=null;const P=[],N=[],I=new st;let E=null,F=null;const G=new Ci;G.viewport=new on;const X=new Ci;X.viewport=new on;const Q=[G,X],se=new NE;let k=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ne){let ve=P[ne];return ve===void 0&&(ve=new Xd,P[ne]=ve),ve.getTargetRaySpace()},this.getControllerGrip=function(ne){let ve=P[ne];return ve===void 0&&(ve=new Xd,P[ne]=ve),ve.getGripSpace()},this.getHand=function(ne){let ve=P[ne];return ve===void 0&&(ve=new Xd,P[ne]=ve),ve.getHandSpace()};function B(ne){const ve=N.indexOf(ne.inputSource);if(ve===-1)return;const Ce=P[ve];Ce!==void 0&&(Ce.update(ne.inputSource,ne.frame,h||f),Ce.dispatchEvent({type:ne.type,data:ne.inputSource}))}function H(){l.removeEventListener("select",B),l.removeEventListener("selectstart",B),l.removeEventListener("selectend",B),l.removeEventListener("squeeze",B),l.removeEventListener("squeezestart",B),l.removeEventListener("squeezeend",B),l.removeEventListener("end",H),l.removeEventListener("inputsourceschange",le);for(let ne=0;ne<P.length;ne++){const ve=N[ne];ve!==null&&(N[ne]=null,P[ne].disconnect(ve))}k=null,W=null,y.reset();for(const ne in S)delete S[ne];if(e.setRenderTarget(D),x=null,g=null,v=null,l=null,w=null,Oe.stop(),s.isPresenting=!1,e.setPixelRatio(E),e.setSize(I.width,I.height,!1),F!==null){const ne=F.camera;ne.fov=F.fov,ne.zoom=F.zoom,ne.updateProjectionMatrix(),F=null}s.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ne){c=ne,s.isPresenting===!0&&ft("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ne){p=ne,s.isPresenting===!0&&ft("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||f},this.setReferenceSpace=function(ne){h=ne},this.getBaseLayer=function(){return g!==null?g:x},this.getBinding=function(){return v===null&&R&&(v=new XRWebGLBinding(l,i)),v},this.getFrame=function(){return M},this.getSession=function(){return l},this.setSession=async function(ne){if(l=ne,l!==null){if(D=e.getRenderTarget(),l.addEventListener("select",B),l.addEventListener("selectstart",B),l.addEventListener("selectend",B),l.addEventListener("squeeze",B),l.addEventListener("squeezestart",B),l.addEventListener("squeezeend",B),l.addEventListener("end",H),l.addEventListener("inputsourceschange",le),O.xrCompatible!==!0&&await i.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(I),R&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ce=null,nt=null,Se=null;O.depth&&(Se=O.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,Ce=O.stencil?Hs:La,nt=O.stencil?sl:sa);const Ge={colorFormat:i.RGBA8,depthFormat:Se,scaleFactor:c};v=this.getBinding(),g=v.createProjectionLayer(Ge),l.updateRenderState({layers:[g]}),e.setPixelRatio(1),e.setSize(g.textureWidth,g.textureHeight,!1),w=new On(g.textureWidth,g.textureHeight,{format:jn,type:Ni,depthTexture:new ol(g.textureWidth,g.textureHeight,nt,void 0,void 0,void 0,void 0,void 0,void 0,Ce),stencilBuffer:O.stencil,colorSpace:e.outputColorSpace,samples:O.antialias?4:0,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}else{const Ce={antialias:O.antialias,alpha:!0,depth:O.depth,stencil:O.stencil,framebufferScaleFactor:c};x=new XRWebGLLayer(l,i,Ce),l.updateRenderState({baseLayer:x}),e.setPixelRatio(1),e.setSize(x.framebufferWidth,x.framebufferHeight,!1),w=new On(x.framebufferWidth,x.framebufferHeight,{format:jn,type:Ni,colorSpace:e.outputColorSpace,stencilBuffer:O.stencil,resolveDepthBuffer:x.ignoreDepthValues===!1,resolveStencilBuffer:x.ignoreDepthValues===!1,storeMultisampledDepthBuffer:x.ignoreDepthValues===!1,storeMultisampledStencilBuffer:x.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(m),h=null,f=await l.requestReferenceSpace(p),Oe.setContext(l),Oe.start(),s.isPresenting=!0,s.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function le(ne){for(let ve=0;ve<ne.removed.length;ve++){const Ce=ne.removed[ve],nt=N.indexOf(Ce);nt>=0&&(N[nt]=null,P[nt].disconnect(Ce))}for(let ve=0;ve<ne.added.length;ve++){const Ce=ne.added[ve];let nt=N.indexOf(Ce);if(nt===-1){for(let Ge=0;Ge<P.length;Ge++)if(Ge>=N.length){N.push(Ce),nt=Ge;break}else if(N[Ge]===null){N[Ge]=Ce,nt=Ge;break}if(nt===-1)break}const Se=P[nt];Se&&Se.connect(Ce)}}const te=new ae,ie=new ae;function U(ne,ve,Ce){te.setFromMatrixPosition(ve.matrixWorld),ie.setFromMatrixPosition(Ce.matrixWorld);const nt=te.distanceTo(ie),Se=ve.projectionMatrix.elements,Ge=Ce.projectionMatrix.elements,_t=Se[14]/(Se[10]-1),Je=Se[14]/(Se[10]+1),rt=(Se[9]+1)/Se[5],xt=(Se[9]-1)/Se[5],lt=(Se[8]-1)/Se[0],ot=(Ge[8]+1)/Ge[0],Pt=_t*lt,Zt=_t*ot,ze=nt/(-lt+ot),dt=ze*-lt;if(ve.matrixWorld.decompose(ne.position,ne.quaternion,ne.scale),ne.translateX(dt),ne.translateZ(ze),ne.matrixWorld.compose(ne.position,ne.quaternion,ne.scale),ne.matrixWorldInverse.copy(ne.matrixWorld).invert(),Se[10]===-1)ne.projectionMatrix.copy(ve.projectionMatrix),ne.projectionMatrixInverse.copy(ve.projectionMatrixInverse);else{const q=_t+ze,Et=Je+ze,wt=Pt-dt,z=Zt+(nt-dt),T=rt*Je/Et*q,$=xt*Je/Et*q;ne.projectionMatrix.makePerspective(wt,z,T,$,q,Et),ne.projectionMatrixInverse.copy(ne.projectionMatrix).invert()}}function J(ne,ve){ve===null?ne.matrixWorld.copy(ne.matrix):ne.matrixWorld.multiplyMatrices(ve.matrixWorld,ne.matrix),ne.matrixWorldInverse.copy(ne.matrixWorld).invert()}this.updateCamera=function(ne){if(l===null)return;let ve=ne.near,Ce=ne.far;y.texture!==null&&(y.depthNear>0&&(ve=y.depthNear),y.depthFar>0&&(Ce=y.depthFar)),se.near=X.near=G.near=ve,se.far=X.far=G.far=Ce,(k!==se.near||W!==se.far)&&(l.updateRenderState({depthNear:se.near,depthFar:se.far}),k=se.near,W=se.far),se.layers.mask=ne.layers.mask|6,G.layers.mask=se.layers.mask&-5,X.layers.mask=se.layers.mask&-3;const nt=ne.parent,Se=se.cameras;J(se,nt);for(let Ge=0;Ge<Se.length;Ge++)J(Se[Ge],nt);Se.length===2?U(se,G,X):se.projectionMatrix.copy(G.projectionMatrix),F===null&&ne.isPerspectiveCamera&&(F={camera:ne,fov:ne.fov,zoom:ne.zoom}),he(ne,se,nt)};function he(ne,ve,Ce){Ce===null?ne.matrix.copy(ve.matrixWorld):(ne.matrix.copy(Ce.matrixWorld),ne.matrix.invert(),ne.matrix.multiply(ve.matrixWorld)),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.updateMatrixWorld(!0),ne.projectionMatrix.copy(ve.projectionMatrix),ne.projectionMatrixInverse.copy(ve.projectionMatrixInverse),ne.isPerspectiveCamera&&(ne.fov=rl*2*Math.atan(1/ne.projectionMatrix.elements[5]),ne.zoom=1)}this.getCamera=function(){return se},this.getFoveation=function(){if(!(g===null&&x===null))return m},this.setFoveation=function(ne){m=ne,g!==null&&(g.fixedFoveation=ne),x!==null&&x.fixedFoveation!==void 0&&(x.fixedFoveation=ne)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(se)},this.getCameraTexture=function(ne){return S[ne]};let be=null;function Re(ne,ve){if(_=ve.getViewerPose(h||f),M=ve,_!==null){const Ce=_.views;x!==null&&(e.setRenderTargetFramebuffer(w,x.framebuffer),e.setRenderTarget(w));let nt=!1;Ce.length!==se.cameras.length&&(se.cameras.length=0,nt=!0);for(let Je=0;Je<Ce.length;Je++){const rt=Ce[Je];let xt=null;if(x!==null)xt=x.getViewport(rt);else{const ot=v.getViewSubImage(g,rt);xt=ot.viewport,Je===0&&(e.setRenderTargetTextures(w,ot.colorTexture,ot.depthStencilTexture),e.setRenderTarget(w))}let lt=Q[Je];lt===void 0&&(lt=new Ci,lt.layers.enable(Je),lt.viewport=new on,Q[Je]=lt),lt.matrix.fromArray(rt.transform.matrix),lt.matrix.decompose(lt.position,lt.quaternion,lt.scale),lt.projectionMatrix.fromArray(rt.projectionMatrix),lt.projectionMatrixInverse.copy(lt.projectionMatrix).invert(),lt.viewport.set(xt.x,xt.y,xt.width,xt.height),Je===0&&(se.matrix.copy(lt.matrix),se.matrix.decompose(se.position,se.quaternion,se.scale)),nt===!0&&se.cameras.push(lt)}const Se=l.enabledFeatures;if(Se&&Se.includes("depth-sensing")&&l.depthUsage=="gpu-optimized"&&R){v=s.getBinding();const Je=v.getDepthInformation(Ce[0]);Je&&Je.isValid&&Je.texture&&y.init(Je,l.renderState)}if(Se&&Se.includes("camera-access")&&R){e.state.unbindTexture(),v=s.getBinding();for(let Je=0;Je<Ce.length;Je++){const rt=Ce[Je].camera;if(rt){let xt=S[rt];xt||(xt=new Ox,S[rt]=xt);const lt=v.getCameraImage(rt);xt.sourceTexture=lt}}}}for(let Ce=0;Ce<P.length;Ce++){const nt=N[Ce],Se=P[Ce];nt!==null&&Se!==void 0&&Se.update(nt,ve,h||f)}be&&be(ne,ve),ve.detectedPlanes&&s.dispatchEvent({type:"planesdetected",data:ve}),M=null}const Oe=new Bx;Oe.setAnimationLoop(Re),this.setAnimationLoop=function(ne){be=ne},this.dispose=function(){}}}const T2=new ln,Wx=new pt;Wx.set(-1,0,0,0,1,0,0,0,1);function A2(r,e){function i(y,S){y.matrixAutoUpdate===!0&&y.updateMatrix(),S.value.copy(y.matrix)}function s(y,S){S.color.getRGB(y.fogColor.value,Px(r)),S.isFog?(y.fogNear.value=S.near,y.fogFar.value=S.far):S.isFogExp2&&(y.fogDensity.value=S.density)}function l(y,S,O,D,w){S.isNodeMaterial?S.uniformsNeedUpdate=!1:S.isMeshBasicMaterial?c(y,S):S.isMeshLambertMaterial?(c(y,S),S.envMap&&(y.envMapIntensity.value=S.envMapIntensity)):S.isMeshToonMaterial?(c(y,S),v(y,S)):S.isMeshPhongMaterial?(c(y,S),_(y,S),S.envMap&&(y.envMapIntensity.value=S.envMapIntensity)):S.isMeshStandardMaterial?(c(y,S),g(y,S),S.isMeshPhysicalMaterial&&x(y,S,w)):S.isMeshMatcapMaterial?(c(y,S),M(y,S)):S.isMeshDepthMaterial?c(y,S):S.isMeshDistanceMaterial?(c(y,S),R(y,S)):S.isMeshNormalMaterial?c(y,S):S.isLineBasicMaterial?(f(y,S),S.isLineDashedMaterial&&p(y,S)):S.isPointsMaterial?m(y,S,O,D):S.isSpriteMaterial?h(y,S):S.isShadowMaterial?(y.color.value.copy(S.color),y.opacity.value=S.opacity):S.isShaderMaterial&&(S.uniformsNeedUpdate=!1)}function c(y,S){y.opacity.value=S.opacity,S.color&&y.diffuse.value.copy(S.color),S.emissive&&y.emissive.value.copy(S.emissive).multiplyScalar(S.emissiveIntensity),S.map&&(y.map.value=S.map,i(S.map,y.mapTransform)),S.alphaMap&&(y.alphaMap.value=S.alphaMap,i(S.alphaMap,y.alphaMapTransform)),S.bumpMap&&(y.bumpMap.value=S.bumpMap,i(S.bumpMap,y.bumpMapTransform),y.bumpScale.value=S.bumpScale,S.side===ai&&(y.bumpScale.value*=-1)),S.normalMap&&(y.normalMap.value=S.normalMap,i(S.normalMap,y.normalMapTransform),y.normalScale.value.copy(S.normalScale),S.side===ai&&y.normalScale.value.negate()),S.displacementMap&&(y.displacementMap.value=S.displacementMap,i(S.displacementMap,y.displacementMapTransform),y.displacementScale.value=S.displacementScale,y.displacementBias.value=S.displacementBias),S.emissiveMap&&(y.emissiveMap.value=S.emissiveMap,i(S.emissiveMap,y.emissiveMapTransform)),S.specularMap&&(y.specularMap.value=S.specularMap,i(S.specularMap,y.specularMapTransform)),S.alphaTest>0&&(y.alphaTest.value=S.alphaTest);const O=e.get(S),D=O.envMap,w=O.envMapRotation;D&&(y.envMap.value=D,y.envMapRotation.value.setFromMatrix4(T2.makeRotationFromEuler(w)).transpose(),D.isCubeTexture&&D.isRenderTargetTexture===!1&&y.envMapRotation.value.premultiply(Wx),y.reflectivity.value=S.reflectivity,y.ior.value=S.ior,y.refractionRatio.value=S.refractionRatio),S.lightMap&&(y.lightMap.value=S.lightMap,y.lightMapIntensity.value=S.lightMapIntensity,i(S.lightMap,y.lightMapTransform)),S.aoMap&&(y.aoMap.value=S.aoMap,y.aoMapIntensity.value=S.aoMapIntensity,i(S.aoMap,y.aoMapTransform))}function f(y,S){y.diffuse.value.copy(S.color),y.opacity.value=S.opacity,S.map&&(y.map.value=S.map,i(S.map,y.mapTransform))}function p(y,S){y.dashSize.value=S.dashSize,y.totalSize.value=S.dashSize+S.gapSize,y.scale.value=S.scale}function m(y,S,O,D){y.diffuse.value.copy(S.color),y.opacity.value=S.opacity,y.size.value=S.size*O,y.scale.value=D*.5,S.map&&(y.map.value=S.map,i(S.map,y.uvTransform)),S.alphaMap&&(y.alphaMap.value=S.alphaMap,i(S.alphaMap,y.alphaMapTransform)),S.alphaTest>0&&(y.alphaTest.value=S.alphaTest)}function h(y,S){y.diffuse.value.copy(S.color),y.opacity.value=S.opacity,y.rotation.value=S.rotation,S.map&&(y.map.value=S.map,i(S.map,y.mapTransform)),S.alphaMap&&(y.alphaMap.value=S.alphaMap,i(S.alphaMap,y.alphaMapTransform)),S.alphaTest>0&&(y.alphaTest.value=S.alphaTest)}function _(y,S){y.specular.value.copy(S.specular),y.shininess.value=Math.max(S.shininess,1e-4)}function v(y,S){S.gradientMap&&(y.gradientMap.value=S.gradientMap)}function g(y,S){y.metalness.value=S.metalness,S.metalnessMap&&(y.metalnessMap.value=S.metalnessMap,i(S.metalnessMap,y.metalnessMapTransform)),y.roughness.value=S.roughness,S.roughnessMap&&(y.roughnessMap.value=S.roughnessMap,i(S.roughnessMap,y.roughnessMapTransform)),S.envMap&&(y.envMapIntensity.value=S.envMapIntensity)}function x(y,S,O){y.ior.value=S.ior,S.sheen>0&&(y.sheenColor.value.copy(S.sheenColor).multiplyScalar(S.sheen),y.sheenRoughness.value=S.sheenRoughness,S.sheenColorMap&&(y.sheenColorMap.value=S.sheenColorMap,i(S.sheenColorMap,y.sheenColorMapTransform)),S.sheenRoughnessMap&&(y.sheenRoughnessMap.value=S.sheenRoughnessMap,i(S.sheenRoughnessMap,y.sheenRoughnessMapTransform))),S.clearcoat>0&&(y.clearcoat.value=S.clearcoat,y.clearcoatRoughness.value=S.clearcoatRoughness,S.clearcoatMap&&(y.clearcoatMap.value=S.clearcoatMap,i(S.clearcoatMap,y.clearcoatMapTransform)),S.clearcoatRoughnessMap&&(y.clearcoatRoughnessMap.value=S.clearcoatRoughnessMap,i(S.clearcoatRoughnessMap,y.clearcoatRoughnessMapTransform)),S.clearcoatNormalMap&&(y.clearcoatNormalMap.value=S.clearcoatNormalMap,i(S.clearcoatNormalMap,y.clearcoatNormalMapTransform),y.clearcoatNormalScale.value.copy(S.clearcoatNormalScale),S.side===ai&&y.clearcoatNormalScale.value.negate())),S.dispersion>0&&(y.dispersion.value=S.dispersion),S.retroreflectivity>0&&(y.retroreflectivity.value=S.retroreflectivity),S.iridescence>0&&(y.iridescence.value=S.iridescence,y.iridescenceIOR.value=S.iridescenceIOR,y.iridescenceThicknessMinimum.value=S.iridescenceThicknessRange[0],y.iridescenceThicknessMaximum.value=S.iridescenceThicknessRange[1],S.iridescenceMap&&(y.iridescenceMap.value=S.iridescenceMap,i(S.iridescenceMap,y.iridescenceMapTransform)),S.iridescenceThicknessMap&&(y.iridescenceThicknessMap.value=S.iridescenceThicknessMap,i(S.iridescenceThicknessMap,y.iridescenceThicknessMapTransform))),S.transmission>0&&(y.transmission.value=S.transmission,y.transmissionSamplerMap.value=O.texture,y.transmissionSamplerSize.value.set(O.width,O.height),S.transmissionMap&&(y.transmissionMap.value=S.transmissionMap,i(S.transmissionMap,y.transmissionMapTransform)),y.thickness.value=S.thickness,S.thicknessMap&&(y.thicknessMap.value=S.thicknessMap,i(S.thicknessMap,y.thicknessMapTransform)),y.attenuationDistance.value=S.attenuationDistance,y.attenuationColor.value.copy(S.attenuationColor)),S.anisotropy>0&&(y.anisotropyVector.value.set(S.anisotropy*Math.cos(S.anisotropyRotation),S.anisotropy*Math.sin(S.anisotropyRotation)),S.anisotropyMap&&(y.anisotropyMap.value=S.anisotropyMap,i(S.anisotropyMap,y.anisotropyMapTransform))),y.specularIntensity.value=S.specularIntensity,y.specularColor.value.copy(S.specularColor),S.specularColorMap&&(y.specularColorMap.value=S.specularColorMap,i(S.specularColorMap,y.specularColorMapTransform)),S.specularIntensityMap&&(y.specularIntensityMap.value=S.specularIntensityMap,i(S.specularIntensityMap,y.specularIntensityMapTransform))}function M(y,S){S.matcap&&(y.matcap.value=S.matcap)}function R(y,S){const O=e.get(S).light;y.referencePosition.value.setFromMatrixPosition(O.matrixWorld),y.nearDistance.value=O.shadow.camera.near,y.farDistance.value=O.shadow.camera.far}return{refreshFogUniforms:s,refreshMaterialUniforms:l}}function R2(r,e,i,s){let l={},c={},f=[];const p=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function m(w,P){const N=P.program;s.uniformBlockBinding(w,N)}function h(w,P){let N=l[w.id];N===void 0&&(y(w),N=_(w),l[w.id]=N,w.addEventListener("dispose",O));const I=P.program;s.updateUBOMapping(w,I);const E=e.render.frame;c[w.id]!==E&&(g(w),c[w.id]=E)}function _(w){const P=v();w.__bindingPointIndex=P;const N=r.createBuffer(),I=w.__size,E=w.usage;return r.bindBuffer(r.UNIFORM_BUFFER,N),r.bufferData(r.UNIFORM_BUFFER,I,E),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,P,N),N}function v(){for(let w=0;w<p;w++)if(f.indexOf(w)===-1)return f.push(w),w;return zt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function g(w){const P=l[w.id],N=w.uniforms,I=w.__cache;r.bindBuffer(r.UNIFORM_BUFFER,P);for(let E=0,F=N.length;E<F;E++){const G=N[E];if(Array.isArray(G))for(let X=0,Q=G.length;X<Q;X++)x(G[X],E,X,I);else x(G,E,0,I)}r.bindBuffer(r.UNIFORM_BUFFER,null)}function x(w,P,N,I){if(R(w,P,N,I)===!0){const E=w.__offset,F=w.value;if(Array.isArray(F)){let G=0;for(let X=0;X<F.length;X++){const Q=F[X],se=S(Q);M(Q,w.__data,G),typeof Q!="number"&&typeof Q!="boolean"&&!Q.isMatrix3&&!ArrayBuffer.isView(Q)&&(G+=se.storage/Float32Array.BYTES_PER_ELEMENT)}}else M(F,w.__data,0);r.bufferSubData(r.UNIFORM_BUFFER,E,w.__data)}}function M(w,P,N){typeof w=="number"||typeof w=="boolean"?P[0]=w:w.isMatrix3?(P[0]=w.elements[0],P[1]=w.elements[1],P[2]=w.elements[2],P[3]=0,P[4]=w.elements[3],P[5]=w.elements[4],P[6]=w.elements[5],P[7]=0,P[8]=w.elements[6],P[9]=w.elements[7],P[10]=w.elements[8],P[11]=0):ArrayBuffer.isView(w)?P.set(new w.constructor(w.buffer,w.byteOffset,P.length)):w.toArray(P,N)}function R(w,P,N,I){const E=w.value,F=P+"_"+N;if(I[F]===void 0)return typeof E=="number"||typeof E=="boolean"?I[F]=E:ArrayBuffer.isView(E)?I[F]=E.slice():I[F]=E.clone(),!0;{const G=I[F];if(typeof E=="number"||typeof E=="boolean"){if(G!==E)return I[F]=E,!0}else{if(ArrayBuffer.isView(E))return!0;if(G.equals(E)===!1)return G.copy(E),!0}}return!1}function y(w){const P=w.uniforms;let N=0;const I=16;for(let F=0,G=P.length;F<G;F++){const X=Array.isArray(P[F])?P[F]:[P[F]];for(let Q=0,se=X.length;Q<se;Q++){const k=X[Q],W=Array.isArray(k.value)?k.value:[k.value];for(let B=0,H=W.length;B<H;B++){const le=W[B],te=S(le),ie=N%I,U=ie%te.boundary,J=ie+U;N+=U,J!==0&&I-J<te.storage&&(N+=I-J),k.__data=new Float32Array(te.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=N,N+=te.storage}}}const E=N%I;return E>0&&(N+=I-E),w.__size=N,w.__cache={},this}function S(w){const P={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(P.boundary=4,P.storage=4):w.isVector2?(P.boundary=8,P.storage=8):w.isVector3||w.isColor?(P.boundary=16,P.storage=12):w.isVector4?(P.boundary=16,P.storage=16):w.isMatrix3?(P.boundary=48,P.storage=48):w.isMatrix4?(P.boundary=64,P.storage=64):w.isTexture?ft("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(w)?(P.boundary=16,P.storage=w.byteLength):ft("WebGLRenderer: Unsupported uniform value type.",w),P}function O(w){const P=w.target;P.removeEventListener("dispose",O);const N=f.indexOf(P.__bindingPointIndex);f.splice(N,1),r.deleteBuffer(l[P.id]),delete l[P.id],delete c[P.id]}function D(){for(const w in l)r.deleteBuffer(l[w]);f=[],l={},c={}}return{bind:m,update:h,dispose:D}}const w2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Ji=null;function C2(){return Ji===null&&(Ji=new vu(w2,16,16,Xs,kn),Ji.name="DFG_LUT",Ji.minFilter=Un,Ji.magFilter=Un,Ji.wrapS=ki,Ji.wrapT=ki,Ji.generateMipmaps=!1,Ji.needsUpdate=!0),Ji}class N2{constructor(e={}){const{canvas:i=Tb(),context:s=null,depth:l=!0,stencil:c=!1,alpha:f=!1,antialias:p=!1,premultipliedAlpha:m=!0,preserveDrawingBuffer:h=!1,powerPreference:_="default",failIfMajorPerformanceCaveat:v=!1,reversedDepthBuffer:g=!1,outputBufferType:x=Ni}=e;this.isWebGLRenderer=!0;let M;if(s!==null){if(typeof WebGLRenderingContext<"u"&&s instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");M=s.getContextAttributes().alpha}else M=f;const R=x,y=new Set([Ap,Tp,Ep]),S=new Set([Ni,sa,al,sl,Mp,bp]),O=new Uint32Array(4),D=new Int32Array(4),w=new ae;let P=null,N=null;const I=[],E=[];let F=null;this.domElement=i,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=aa,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const G=this;let X=!1,Q=null,se=null,k=null,W=null;this._outputColorSpace=Yn;let B=0,H=0,le=null,te=-1,ie=null;const U=new on,J=new on;let he=null;const be=new Lt(0);let Re=0,Oe=i.width,ne=i.height,ve=1,Ce=null,nt=null;const Se=new on(0,0,Oe,ne),Ge=new on(0,0,Oe,ne);let _t=!1;const Je=new Dx;let rt=!1,xt=!1;const lt=new ln,ot=new ae,Pt=new on,Zt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ze=!1;function dt(){return le===null?ve:1}let q=s;function Et(C,Y){return i.getContext(C,Y)}let wt,z,T,$,ce,me,we,Le,ge,Z,Me,Pe,Ue,De,Ke,it,ut,K,Ne,xe,Ie,He,Ae;try{const C={alpha:!0,depth:l,stencil:c,antialias:p,premultipliedAlpha:m,preserveDrawingBuffer:h,powerPreference:_,failIfMajorPerformanceCaveat:v};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${hp}`),i.addEventListener("webglcontextlost",Vt,!1),i.addEventListener("webglcontextrestored",Ut,!1),i.addEventListener("webglcontextcreationerror",Pn,!1),q===null){const Y="webgl2";if(q=Et(Y,C),q===null)throw Et(Y)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}$e()}catch(C){throw i.removeEventListener("webglcontextlost",Vt,!1),i.removeEventListener("webglcontextrestored",Ut,!1),i.removeEventListener("webglcontextcreationerror",Pn,!1),zt("WebGLRenderer: "+C.message),C}function $e(){wt=new CA(q),wt.init(),Ie=new S2(q,wt),z=new xA(q,wt,e,Ie),T=new v2(q,wt),z.reversedDepthBuffer&&g&&T.buffers.depth.setReversed(!0),se=q.createFramebuffer(),k=q.createFramebuffer(),W=q.createFramebuffer(),$=new LA(q),ce=new a2,me=new x2(q,wt,T,ce,z,Ie,$),we=new wA(G),Le=new OE(q),He=new _A(q,Le),ge=new NA(q,Le,$,He),Z=new OA(q,ge,Le,He,$),K=new UA(q,z,me),Ke=new SA(ce),Me=new i2(G,we,wt,z,He,Ke),Pe=new A2(G,ce),Ue=new r2,De=new d2(wt),ut=new gA(G,we,T,Z,M,m),it=new _2(G,Z,z),Ae=new R2(q,$,z,T),Ne=new vA(q,wt,$),xe=new DA(q,wt,$),$.programs=Me.programs,G.capabilities=z,G.extensions=wt,G.properties=ce,G.renderLists=Ue,G.shadowMap=it,G.state=T,G.info=$}R!==Ni&&(F=new IA(R,i.width,i.height,p,l,c));const je=new E2(G,q);this.xr=je,this.getContext=function(){return q},this.getContextAttributes=function(){return q.getContextAttributes()},this.forceContextLoss=function(){const C=wt.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){const C=wt.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(C){C!==void 0&&(ve=C,this.setSize(Oe,ne,!1))},this.getSize=function(C){return C.set(Oe,ne)},this.setSize=function(C,Y,pe=!0){if(je.isPresenting){ft("WebGLRenderer: Can't change size while VR device is presenting.");return}Oe=C,ne=Y,i.width=Math.floor(C*ve),i.height=Math.floor(Y*ve),pe===!0&&(i.style.width=C+"px",i.style.height=Y+"px"),F!==null&&F.setSize(i.width,i.height),this.setViewport(0,0,C,Y)},this.getDrawingBufferSize=function(C){return C.set(Oe*ve,ne*ve).floor()},this.setDrawingBufferSize=function(C,Y,pe){Oe=C,ne=Y,ve=pe,i.width=Math.floor(C*pe),i.height=Math.floor(Y*pe),this.setViewport(0,0,C,Y)},this.setEffects=function(C){if(R===Ni){zt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let Y=0;Y<C.length;Y++)if(C[Y].isOutputPass===!0){ft("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}F.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(U)},this.getViewport=function(C){return C.copy(Se)},this.setViewport=function(C,Y,pe,re){C.isVector4?Se.set(C.x,C.y,C.z,C.w):Se.set(C,Y,pe,re),T.viewport(U.copy(Se).multiplyScalar(ve).round())},this.getScissor=function(C){return C.copy(Ge)},this.setScissor=function(C,Y,pe,re){C.isVector4?Ge.set(C.x,C.y,C.z,C.w):Ge.set(C,Y,pe,re),T.scissor(J.copy(Ge).multiplyScalar(ve).round())},this.getScissorTest=function(){return _t},this.setScissorTest=function(C){T.setScissorTest(_t=C)},this.setOpaqueSort=function(C){Ce=C},this.setTransparentSort=function(C){nt=C},this.getClearColor=function(C){return C.copy(ut.getClearColor())},this.setClearColor=function(){ut.setClearColor(...arguments)},this.getClearAlpha=function(){return ut.getClearAlpha()},this.setClearAlpha=function(){ut.setClearAlpha(...arguments)},this.clear=function(C=!0,Y=!0,pe=!0){let re=0;if(C){let oe=!1;if(le!==null){const ke=le.texture.format;oe=y.has(ke)}if(oe){const ke=le.texture.type,qe=S.has(ke),Fe=ut.getClearColor(),Xe=ut.getClearAlpha(),We=Fe.r,mt=Fe.g,bt=Fe.b;qe?(O[0]=We,O[1]=mt,O[2]=bt,O[3]=Xe,q.clearBufferuiv(q.COLOR,0,O)):(D[0]=We,D[1]=mt,D[2]=bt,D[3]=Xe,q.clearBufferiv(q.COLOR,0,D))}else re|=q.COLOR_BUFFER_BIT}Y&&(re|=q.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),pe&&(re|=q.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),re!==0&&q.clear(re)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),Q=C},this.dispose=function(){i.removeEventListener("webglcontextlost",Vt,!1),i.removeEventListener("webglcontextrestored",Ut,!1),i.removeEventListener("webglcontextcreationerror",Pn,!1),ut.dispose(),Ue.dispose(),De.dispose(),ce.dispose(),we.dispose(),Z.dispose(),He.dispose(),Ae.dispose(),Me.dispose(),je.dispose(),je.removeEventListener("sessionstart",dn),je.removeEventListener("sessionend",wn),Zn.stop()};function Vt(C){C.preventDefault(),k_("WebGLRenderer: Context Lost."),X=!0}function Ut(){k_("WebGLRenderer: Context Restored."),X=!1;const C=$.autoReset,Y=it.enabled,pe=it.autoUpdate,re=it.needsUpdate,oe=it.type;$e(),$.autoReset=C,it.enabled=Y,it.autoUpdate=pe,it.needsUpdate=re,it.type=oe}function Pn(C){zt("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function ri(C){const Y=C.target;Y.removeEventListener("dispose",ri),Qr(Y)}function Qr(C){Jr(C),ce.remove(C)}function Jr(C){const Y=ce.get(C).programs;Y!==void 0&&(Y.forEach(function(pe){Me.releaseProgram(pe)}),C.isShaderMaterial&&Me.releaseShaderCache(C))}this.renderBufferDirect=function(C,Y,pe,re,oe,ke){Y===null&&(Y=Zt);const qe=oe.isMesh&&oe.matrixWorld.determinantAffine()<0,Fe=Pa(C,Y,pe,re,oe);T.setMaterial(re,qe);let Xe=pe.index,We=1;if(re.wireframe===!0){if(Xe=ge.getWireframeAttribute(pe),Xe===void 0)return;We=2}const mt=pe.drawRange,bt=pe.attributes.position;let Ze=mt.start*We,It=(mt.start+mt.count)*We;ke!==null&&(Ze=Math.max(Ze,ke.start*We),It=Math.min(It,(ke.start+ke.count)*We)),Xe!==null?(Ze=Math.max(Ze,0),It=Math.min(It,Xe.count)):bt!=null&&(Ze=Math.max(Ze,0),It=Math.min(It,bt.count));const $t=It-Ze;if($t<0||$t===1/0)return;He.setup(oe,re,Fe,pe,Xe);let Qt,St=Ne;if(Xe!==null&&(Qt=Le.get(Xe),St=xe,St.setIndex(Qt)),oe.isMesh)re.wireframe===!0?(T.setLineWidth(re.wireframeLinewidth*dt()),St.setMode(q.LINES)):St.setMode(q.TRIANGLES);else if(oe.isLine){let pn=re.linewidth;pn===void 0&&(pn=1),T.setLineWidth(pn*dt()),oe.isLineSegments?St.setMode(q.LINES):oe.isLineLoop?St.setMode(q.LINE_LOOP):St.setMode(q.LINE_STRIP)}else oe.isPoints?St.setMode(q.POINTS):oe.isSprite&&St.setMode(q.TRIANGLES);if(oe.isBatchedMesh)if(wt.get("WEBGL_multi_draw"))St.renderMultiDraw(oe._multiDrawStarts,oe._multiDrawCounts,oe._multiDrawCount);else{const pn=oe._multiDrawStarts,Ye=oe._multiDrawCounts,Sn=oe._multiDrawCount,yt=Xe?Le.get(Xe).bytesPerElement:1,Vn=ce.get(re).currentProgram.getUniforms();for(let oi=0;oi<Sn;oi++)Vn.setValue(q,"_gl_DrawID",oi),St.render(pn[oi]/yt,Ye[oi])}else if(oe.isInstancedMesh)St.renderInstances(Ze,$t,oe.count);else if(pe.isInstancedBufferGeometry){const pn=pe._maxInstanceCount!==void 0?pe._maxInstanceCount:1/0,Ye=Math.min(pe.instanceCount,pn);St.renderInstances(Ze,$t,Ye)}else St.render(Ze,$t)};function $r(C,Y,pe,re){Q!==null&&C.isNodeMaterial&&Q.setObject(re,C),rt===!0&&Ke.setState(C,pe,!1),C.transparent===!0&&C.side===ta&&C.forceSinglePass===!1?(C.side=ai,C.needsUpdate=!0,Oa(C,Y,re),C.side=Vs,C.needsUpdate=!0,Oa(C,Y,re),C.side=ta):Oa(C,Y,re)}this.compile=function(C,Y,pe=null){pe===null&&(pe=C),Q!==null&&Q.renderStart(C,Y,pe),N=De.get(pe),N.init(Y),E.push(N),pe.traverseVisible(function(oe){oe.isLight&&oe.layers.test(Y.layers)&&(N.pushLight(oe),oe.castShadow&&N.pushShadow(oe))}),C!==pe&&C.traverseVisible(function(oe){oe.isLight&&oe.layers.test(Y.layers)&&(N.pushLight(oe),oe.castShadow&&N.pushShadow(oe))}),N.setupLights(),Q!==null&&Q.updateLights(N.state.lightsArray),xt=this.localClippingEnabled,rt=Ke.init(this.clippingPlanes,xt),rt===!0&&Ke.setGlobalState(this.clippingPlanes,Y),Q!==null&&it.render(N.state.shadowsArray,pe,Y);const re=new Set;return C.traverse(function(oe){if(!(oe.isMesh||oe.isPoints||oe.isLine||oe.isSprite))return;const ke=oe.material;if(ke)if(Array.isArray(ke))for(let qe=0;qe<ke.length;qe++){const Fe=ke[qe];$r(Fe,pe,Y,oe),re.add(Fe)}else $r(ke,pe,Y,oe),re.add(ke)}),N=E.pop(),Q!==null&&Q.renderEnd(),re},this.compileAsync=function(C,Y,pe=null){const re=this.compile(C,Y,pe);return new Promise(oe=>{function ke(){if(re.forEach(function(qe){const Xe=ce.get(qe).currentProgram;(Xe===void 0||Xe.isReady())&&re.delete(qe)}),re.size===0){oe(C);return}setTimeout(ke,10)}wt.get("KHR_parallel_shader_compile")!==null?ke():setTimeout(ke,10)})};let Ys=null;function Xi(C){Ys&&Ys(C)}function dn(){Zn.stop()}function wn(){Zn.start()}const Zn=new Bx;Zn.setAnimationLoop(Xi),typeof self<"u"&&Zn.setContext(self),this.setAnimationLoop=function(C){Ys=C,je.setAnimationLoop(C),C===null?Zn.stop():Zn.start()},je.addEventListener("sessionstart",dn),je.addEventListener("sessionend",wn),this.render=function(C,Y){if(Y!==void 0&&Y.isCamera!==!0){zt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(X===!0)return;Q!==null&&Q.renderStart(C,Y);const pe=je.enabled===!0&&je.isPresenting===!0,re=F!==null&&(le===null||pe)&&F.begin(G,le);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),Y.parent===null&&Y.matrixWorldAutoUpdate===!0&&Y.updateMatrixWorld(),je.enabled===!0&&je.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(je.cameraAutoUpdate===!0&&je.updateCamera(Y),Y=je.getCamera()),C.isScene===!0&&C.onBeforeRender(G,C,Y,le),N=De.get(C,E.length),N.init(Y),N.state.textureUnits=me.getTextureUnits(),E.push(N),lt.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),Je.setFromProjectionMatrix(lt,na,Y.reversedDepth),xt=this.localClippingEnabled,rt=Ke.init(this.clippingPlanes,xt),P=Ue.get(C,I.length),P.init(),I.push(P),je.enabled===!0&&je.isPresenting===!0){const qe=G.xr.getDepthSensingMesh();qe!==null&&hs(qe,Y,-1/0,G.sortObjects)}hs(C,Y,0,G.sortObjects),P.finish(),Q!==null&&Q.updateLights(N.state.lightsArray),G.sortObjects===!0&&P.sort(Ce,nt),ze=je.enabled===!1||je.isPresenting===!1||je.hasDepthSensing()===!1,ze&&ut.addToRenderList(P,C),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),rt===!0&&Ke.beginShadows();const oe=N.state.shadowsArray;if(it.render(oe,C,Y),rt===!0&&Ke.endShadows(),(re&&F.hasRenderPass())===!1){const qe=P.opaque,Fe=P.transmissive;if(N.setupLights(),Y.isArrayCamera){const Xe=Y.cameras;if(Fe.length>0)for(let We=0,mt=Xe.length;We<mt;We++){const bt=Xe[We];hl(qe,Fe,C,bt)}ze&&ut.render(C);for(let We=0,mt=Xe.length;We<mt;We++){const bt=Xe[We];dl(P,C,bt,bt.viewport)}}else Fe.length>0&&hl(qe,Fe,C,Y),ze&&ut.render(C),dl(P,C,Y)}le!==null&&H===0&&(me.updateMultisampleRenderTarget(le),me.updateRenderTargetMipmap(le)),re&&F.end(G),C.isScene===!0&&C.onAfterRender(G,C,Y),He.resetDefaultState(),te=-1,ie=null,E.pop(),E.length>0?(N=E[E.length-1],me.setTextureUnits(N.state.textureUnits),rt===!0&&Ke.setGlobalState(G.clippingPlanes,N.state.camera)):N=null,I.pop(),I.length>0?P=I[I.length-1]:P=null,Q!==null&&Q.renderEnd()};function hs(C,Y,pe,re){if(C.visible===!1)return;if(C.layers.test(Y.layers)){if(C.isGroup)pe=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(Y);else if(C.isLightProbeGrid)N.pushLightProbeGrid(C);else if(C.isLight)N.pushLight(C),C.castShadow&&N.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||C.intersectsFrustum(Je)){re&&Pt.setFromMatrixPosition(C.matrixWorld).applyMatrix4(lt);const qe=Z.update(C),Fe=C.material;Fe.visible&&P.push(C,qe,Fe,pe,Pt.z,null,Y)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||C.intersectsFrustum(Je))){const qe=Z.update(C),Fe=C.material;if(re&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),Pt.copy(C.boundingSphere.center)):(qe.boundingSphere===null&&qe.computeBoundingSphere(),Pt.copy(qe.boundingSphere.center)),Pt.applyMatrix4(C.matrixWorld).applyMatrix4(lt)),Array.isArray(Fe)){const Xe=qe.groups;for(let We=0,mt=Xe.length;We<mt;We++){const bt=Xe[We],Ze=Fe[bt.materialIndex];Ze&&Ze.visible&&P.push(C,qe,Ze,pe,Pt.z,bt,Y)}}else Fe.visible&&P.push(C,qe,Fe,pe,Pt.z,null,Y)}}const ke=C.children;for(let qe=0,Fe=ke.length;qe<Fe;qe++)hs(ke[qe],Y,pe,re)}function dl(C,Y,pe,re){const{opaque:oe,transmissive:ke,transparent:qe}=C;N.setupLightsView(pe),rt===!0&&Ke.setGlobalState(G.clippingPlanes,pe),re&&T.viewport(U.copy(re)),oe.length>0&&ps(oe,Y,pe),ke.length>0&&ps(ke,Y,pe),qe.length>0&&ps(qe,Y,pe),T.buffers.depth.setTest(!0),T.buffers.depth.setMask(!0),T.buffers.color.setMask(!0),T.setPolygonOffset(!1)}function hl(C,Y,pe,re){if((pe.isScene===!0?pe.overrideMaterial:null)!==null)return;if(N.state.transmissionRenderTarget[re.id]===void 0){const Ze=wt.has("EXT_color_buffer_half_float")||wt.has("EXT_color_buffer_float");N.state.transmissionRenderTarget[re.id]=new On(1,1,{generateMipmaps:!0,type:Ze?kn:Ni,minFilter:zs,samples:Math.max(4,z.samples),stencilBuffer:c,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Dt.workingColorSpace})}const ke=N.state.transmissionRenderTarget[re.id],qe=re.viewport||U;ke.setSize(qe.z*G.transmissionResolutionScale,qe.w*G.transmissionResolutionScale);const Fe=G.getRenderTarget(),Xe=G.getActiveCubeFace(),We=G.getActiveMipmapLevel();G.setRenderTarget(ke),G.getClearColor(be),Re=G.getClearAlpha(),Re<1&&G.setClearColor(16777215,.5),G.clear(),ze&&ut.render(pe);const mt=G.toneMapping;G.toneMapping=aa;const bt=re.viewport;if(re.viewport!==void 0&&(re.viewport=void 0),N.setupLightsView(re),rt===!0&&Ke.setGlobalState(G.clippingPlanes,re),ps(C,pe,re),me.updateMultisampleRenderTarget(ke),me.updateRenderTargetMipmap(ke),wt.has("WEBGL_multisampled_render_to_texture")===!1){let Ze=!1;for(let It=0,$t=Y.length;It<$t;It++){const Qt=Y[It],{object:St,geometry:pn,material:Ye,group:Sn}=Qt;if(Ye.side===ta&&St.layers.test(re.layers)){const yt=Ye.side;Ye.side=ai,Ye.needsUpdate=!0,Ua(St,pe,re,pn,Ye,Sn),Ye.side=yt,Ye.needsUpdate=!0,Ze=!0}}Ze===!0&&(me.updateMultisampleRenderTarget(ke),me.updateRenderTargetMipmap(ke))}G.setRenderTarget(Fe,Xe,We),G.setClearColor(be,Re),bt!==void 0&&(re.viewport=bt),G.toneMapping=mt}function ps(C,Y,pe){const re=Y.isScene===!0?Y.overrideMaterial:null;for(let oe=0,ke=C.length;oe<ke;oe++){const qe=C[oe],{object:Fe,geometry:Xe,group:We}=qe;let mt=qe.material;mt.allowOverride===!0&&re!==null&&(mt=re),Fe.layers.test(pe.layers)&&Ua(Fe,Y,pe,Xe,mt,We)}}function Ua(C,Y,pe,re,oe,ke){Q!==null&&oe.isNodeMaterial&&Q.setObject(C,oe),C.onBeforeRender(G,Y,pe,re,oe,ke),C.modelViewMatrix.multiplyMatrices(pe.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),oe.onBeforeRender(G,Y,pe,re,C,ke),oe.transparent===!0&&oe.side===ta&&oe.forceSinglePass===!1?(oe.side=ai,oe.needsUpdate=!0,G.renderBufferDirect(pe,Y,re,oe,C,ke),oe.side=Vs,oe.needsUpdate=!0,G.renderBufferDirect(pe,Y,re,oe,C,ke),oe.side=ta):G.renderBufferDirect(pe,Y,re,oe,C,ke),C.onAfterRender(G,Y,pe,re,oe,ke)}function Oa(C,Y,pe){Y.isScene!==!0&&(Y=Zt);const re=ce.get(C),oe=N.state.lights,ke=N.state.shadowsArray,qe=oe.state.version,Fe=Me.getParameters(C,oe.state,ke,Y,pe,N.state.lightProbeGridArray),Xe=Me.getProgramCacheKey(Fe);let We=re.programs;re.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?Y.environment:null,re.fog=Y.fog;const mt=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;re.envMap=we.get(C.envMap||re.environment,mt),re.envMapRotation=re.environment!==null&&C.envMap===null?Y.environmentRotation:C.envMapRotation,We===void 0&&(C.addEventListener("dispose",ri),We=new Map,re.programs=We);let bt=We.get(Xe);if(bt!==void 0){if(re.currentProgram===bt&&re.lightsStateVersion===qe)return oa(C,Fe),bt}else Fe.uniforms=Me.getUniforms(C),Q!==null&&C.isNodeMaterial&&Q.build(C,pe,Fe),C.onBeforeCompile(Fe,G),bt=Me.acquireProgram(Fe,Xe),We.set(Xe,bt),re.uniforms=Fe.uniforms;const Ze=re.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Ze.clippingPlanes=Ke.uniform),oa(C,Fe),re.needsLights=pl(C),re.lightsStateVersion=qe,re.needsLights&&(Ze.ambientLightColor.value=oe.state.ambient,Ze.lightProbe.value=oe.state.probe,Ze.sunLights.value=oe.state.sun,Ze.sunLightShadows.value=oe.state.sunShadow,Ze.directionalLights.value=oe.state.directional,Ze.directionalLightShadows.value=oe.state.directionalShadow,Ze.spotLights.value=oe.state.spot,Ze.spotLightShadows.value=oe.state.spotShadow,Ze.rectAreaLights.value=oe.state.rectArea,Ze.ltc_1.value=oe.state.rectAreaLTC1,Ze.ltc_2.value=oe.state.rectAreaLTC2,Ze.pointLights.value=oe.state.point,Ze.pointLightShadows.value=oe.state.pointShadow,Ze.hemisphereLights.value=oe.state.hemi,Ze.sunShadowMatrix.value=oe.state.sunShadowMatrix,Ze.sunShadowCascade.value=oe.state.sunShadowCascade,Ze.directionalShadowMatrix.value=oe.state.directionalShadowMatrix,Ze.spotLightMatrix.value=oe.state.spotLightMatrix,Ze.spotLightMap.value=oe.state.spotLightMap,Ze.pointShadowMatrix.value=oe.state.pointShadowMatrix),re.lightProbeGrid=N.state.lightProbeGridArray.length>0,re.currentProgram=bt,re.uniformsList=null,bt}function ra(C){if(C.uniformsList===null){const Y=C.currentProgram.getUniforms();C.uniformsList=au.seqWithValue(Y.seq,C.uniforms)}return C.uniformsList}function oa(C,Y){const pe=ce.get(C);pe.outputColorSpace=Y.outputColorSpace,pe.batching=Y.batching,pe.batchingColor=Y.batchingColor,pe.instancing=Y.instancing,pe.instancingColor=Y.instancingColor,pe.instancingMorph=Y.instancingMorph,pe.skinning=Y.skinning,pe.morphTargets=Y.morphTargets,pe.morphNormals=Y.morphNormals,pe.morphColors=Y.morphColors,pe.morphTargetsCount=Y.morphTargetsCount,pe.numClippingPlanes=Y.numClippingPlanes,pe.numIntersection=Y.numClipIntersection,pe.vertexAlphas=Y.vertexAlphas,pe.vertexTangents=Y.vertexTangents,pe.toneMapping=Y.toneMapping}function ms(C,Y){if(C.length===0)return null;if(C.length===1)return C[0].texture!==null?C[0]:null;w.setFromMatrixPosition(Y.matrixWorld);for(let pe=0,re=C.length;pe<re;pe++){const oe=C[pe];if(oe.texture!==null&&oe.boundingBox.containsPoint(w))return oe}return null}function Pa(C,Y,pe,re,oe){Y.isScene!==!0&&(Y=Zt),me.resetTextureUnits();const ke=Y.fog,qe=re.isMeshStandardMaterial||re.isMeshLambertMaterial||re.isMeshPhongMaterial?Y.environment:null,Fe=le===null?G.outputColorSpace:le.isXRRenderTarget===!0?le.texture.colorSpace:Dt.workingColorSpace,Xe=re.isMeshStandardMaterial||re.isMeshLambertMaterial&&!re.envMap||re.isMeshPhongMaterial&&!re.envMap,We=we.get(re.envMap||qe,Xe),mt=re.vertexColors===!0&&!!pe.attributes.color&&pe.attributes.color.itemSize===4,bt=!!pe.attributes.tangent&&(!!re.normalMap||re.anisotropy>0),Ze=!!pe.morphAttributes.position,It=!!pe.morphAttributes.normal,$t=!!pe.morphAttributes.color;let Qt=aa;re.toneMapped&&(le===null||le.isXRRenderTarget===!0)&&(Qt=G.toneMapping);const St=pe.morphAttributes.position||pe.morphAttributes.normal||pe.morphAttributes.color,pn=St!==void 0?St.length:0,Ye=ce.get(re),Sn=N.state.lights;if(rt===!0&&(xt===!0||C!==ie)){const qt=C===ie&&re.id===te;Ke.setState(re,C,qt)}let yt=!1;re.version===Ye.__version?(Ye.needsLights&&Ye.lightsStateVersion!==Sn.state.version||Ye.outputColorSpace!==Fe||oe.isBatchedMesh&&Ye.batching===!1||!oe.isBatchedMesh&&Ye.batching===!0||oe.isBatchedMesh&&Ye.batchingColor===!0&&oe._colorsTexture===null||oe.isBatchedMesh&&Ye.batchingColor===!1&&oe._colorsTexture!==null||oe.isInstancedMesh&&Ye.instancing===!1||!oe.isInstancedMesh&&Ye.instancing===!0||oe.isSkinnedMesh&&Ye.skinning===!1||!oe.isSkinnedMesh&&Ye.skinning===!0||oe.isInstancedMesh&&Ye.instancingColor===!0&&oe.instanceColor===null||oe.isInstancedMesh&&Ye.instancingColor===!1&&oe.instanceColor!==null||oe.isInstancedMesh&&Ye.instancingMorph===!0&&oe.morphTexture===null||oe.isInstancedMesh&&Ye.instancingMorph===!1&&oe.morphTexture!==null||Ye.envMap!==We||re.fog===!0&&Ye.fog!==ke||Ye.numClippingPlanes!==void 0&&(Ye.numClippingPlanes!==Ke.numPlanes||Ye.numIntersection!==Ke.numIntersection)||Ye.vertexAlphas!==mt||Ye.vertexTangents!==bt||Ye.morphTargets!==Ze||Ye.morphNormals!==It||Ye.morphColors!==$t||Ye.toneMapping!==Qt||Ye.morphTargetsCount!==pn||!!Ye.lightProbeGrid!=N.state.lightProbeGridArray.length>0)&&(yt=!0):(yt=!0,Ye.__version=re.version);let Vn=Ye.currentProgram;yt===!0&&(Vn=Oa(re,Y,oe),Q&&re.isNodeMaterial&&Q.onUpdateProgram(re,Vn,Ye));let oi=!1,Gn=!1,Ia=!1;const Ht=Vn.getUniforms(),nn=Ye.uniforms;if(T.useProgram(Vn.program)&&(oi=!0,Gn=!0,Ia=!0),re.id!==te&&(te=re.id,Gn=!0),Ye.needsLights){const qt=ms(N.state.lightProbeGridArray,oe);Ye.lightProbeGrid!==qt&&(Ye.lightProbeGrid=qt,Gn=!0)}if(oi||ie!==C){T.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),Ht.setValue(q,"projectionMatrix",C.projectionMatrix),Ht.setValue(q,"viewMatrix",C.matrixWorldInverse);const Wi=Ht.map.cameraPosition;Wi!==void 0&&Wi.setValue(q,ot.setFromMatrixPosition(C.matrixWorld)),z.logarithmicDepthBuffer&&Ht.setValue(q,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(re.isMeshPhongMaterial||re.isMeshToonMaterial||re.isMeshLambertMaterial||re.isMeshBasicMaterial||re.isMeshStandardMaterial||re.isShaderMaterial)&&Ht.setValue(q,"isOrthographic",C.isOrthographicCamera===!0),ie!==C&&(ie=C,Gn=!0,Ia=!0)}if(Ye.needsLights&&(Sn.state.sunShadowMap.length>0&&Ht.setValue(q,"sunShadowMap",Sn.state.sunShadowMap,me),Sn.state.directionalShadowMap.length>0&&Ht.setValue(q,"directionalShadowMap",Sn.state.directionalShadowMap,me),Sn.state.spotShadowMap.length>0&&Ht.setValue(q,"spotShadowMap",Sn.state.spotShadowMap,me),Sn.state.pointShadowMap.length>0&&Ht.setValue(q,"pointShadowMap",Sn.state.pointShadowMap,me)),oe.isSkinnedMesh){Ht.setOptional(q,oe,"bindMatrix"),Ht.setOptional(q,oe,"bindMatrixInverse");const qt=oe.skeleton;qt&&(qt.boneTexture===null&&qt.computeBoneTexture(),Ht.setValue(q,"boneTexture",qt.boneTexture,me))}oe.isBatchedMesh&&(Ht.setOptional(q,oe,"batchingTexture"),Ht.setValue(q,"batchingTexture",oe._matricesTexture,me),Ht.setOptional(q,oe,"batchingIdTexture"),Ht.setValue(q,"batchingIdTexture",oe._indirectTexture,me),Ht.setOptional(q,oe,"batchingColorTexture"),oe._colorsTexture!==null&&Ht.setValue(q,"batchingColorTexture",oe._colorsTexture,me));const vi=pe.morphAttributes;if((vi.position!==void 0||vi.normal!==void 0||vi.color!==void 0)&&K.update(oe,pe,Vn),(Gn||Ye.receiveShadow!==oe.receiveShadow)&&(Ye.receiveShadow=oe.receiveShadow,Ht.setValue(q,"receiveShadow",oe.receiveShadow)),(re.isMeshStandardMaterial||re.isMeshLambertMaterial||re.isMeshPhongMaterial)&&re.envMap===null&&Y.environment!==null&&(nn.envMapIntensity.value=Y.environmentIntensity),nn.dfgLUT!==void 0&&(nn.dfgLUT.value=C2()),Gn){if(Ht.setValue(q,"toneMappingExposure",G.toneMappingExposure),Ye.needsLights&&hn(nn,Ia),ke&&re.fog===!0&&Pe.refreshFogUniforms(nn,ke),Pe.refreshMaterialUniforms(nn,re,ve,ne,N.state.transmissionRenderTarget[C.id]),Ye.needsLights&&Ye.lightProbeGrid){const qt=Ye.lightProbeGrid;nn.probesSH.value=qt.texture,nn.probesMin.value.copy(qt.boundingBox.min),nn.probesMax.value.copy(qt.boundingBox.max),nn.probesResolution.value.copy(qt.resolution)}au.upload(q,ra(Ye),nn,me)}if(re.isShaderMaterial&&re.uniformsNeedUpdate===!0&&(au.upload(q,ra(Ye),nn,me),re.uniformsNeedUpdate=!1),re.isSpriteMaterial&&Ht.setValue(q,"center",oe.center),Ht.setValue(q,"modelViewMatrix",oe.modelViewMatrix),Ht.setValue(q,"normalMatrix",oe.normalMatrix),Ht.setValue(q,"modelMatrix",oe.matrixWorld),re.uniformsGroups!==void 0){const qt=re.uniformsGroups;for(let Wi=0,Di=qt.length;Wi<Di;Wi++){const xi=qt[Wi];Ae.update(xi,Vn),Ae.bind(xi,Vn)}}return Vn}function hn(C,Y){C.ambientLightColor.needsUpdate=Y,C.lightProbe.needsUpdate=Y,C.sunLights.needsUpdate=Y,C.sunLightShadows.needsUpdate=Y,C.directionalLights.needsUpdate=Y,C.directionalLightShadows.needsUpdate=Y,C.pointLights.needsUpdate=Y,C.pointLightShadows.needsUpdate=Y,C.spotLights.needsUpdate=Y,C.spotLightShadows.needsUpdate=Y,C.rectAreaLights.needsUpdate=Y,C.hemisphereLights.needsUpdate=Y}function pl(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return le},this.setRenderTargetTextures=function(C,Y,pe){const re=ce.get(C);re.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,re.__autoAllocateDepthBuffer===!1&&(re.__useRenderToTexture=!1),ce.get(C.texture).__webglTexture=Y,ce.get(C.depthTexture).__webglTexture=re.__autoAllocateDepthBuffer?void 0:pe,re.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,Y){const pe=ce.get(C);pe.__webglFramebuffer=Y,pe.__useDefaultFramebuffer=Y===void 0},this.setRenderTarget=function(C,Y=0,pe=0){le=C,B=Y,H=pe;let re=null,oe=!1,ke=!1;if(C){const Fe=ce.get(C);if(Fe.__useDefaultFramebuffer!==void 0){T.bindFramebuffer(q.FRAMEBUFFER,Fe.__webglFramebuffer),U.copy(C.viewport),J.copy(C.scissor),he=C.scissorTest,T.viewport(U),T.scissor(J),T.setScissorTest(he),te=-1;return}else if(Fe.__webglFramebuffer===void 0)me.setupRenderTarget(C);else if(Fe.__hasExternalTextures)me.rebindTextures(C,ce.get(C.texture).__webglTexture,ce.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){const mt=C.depthTexture;if(Fe.__boundDepthTexture!==mt){if(mt!==null&&ce.has(mt)&&(C.width!==mt.image.width||C.height!==mt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");me.setupDepthRenderbuffer(C)}}const Xe=C.texture;(Xe.isData3DTexture||Xe.isDataArrayTexture||Xe.isCompressedArrayTexture)&&(ke=!0);const We=ce.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(We[Y])?re=We[Y][pe]:re=We[Y],oe=!0):C.samples>0&&me.useMultisampledRTT(C)===!1?re=ce.get(C).__webglMultisampledFramebuffer:Array.isArray(We)?re=We[pe]:re=We,U.copy(C.viewport),J.copy(C.scissor),he=C.scissorTest}else U.copy(Se).multiplyScalar(ve).floor(),J.copy(Ge).multiplyScalar(ve).floor(),he=_t;if(pe!==0&&(re=se),T.bindFramebuffer(q.FRAMEBUFFER,re)&&T.drawBuffers(C,re),T.viewport(U),T.scissor(J),T.setScissorTest(he),oe){const Fe=ce.get(C.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Fe.__webglTexture,pe)}else if(ke){const Fe=Y;for(let Xe=0;Xe<C.textures.length;Xe++){const We=ce.get(C.textures[Xe]);q.framebufferTextureLayer(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0+Xe,We.__webglTexture,pe,Fe)}}else if(C!==null&&pe!==0){const Fe=ce.get(C.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,Fe.__webglTexture,pe)}te=-1};function eo(C){const Y=ce.get(C);return(Y.__readFormat!==C.format||Y.__readType!==C.type)&&(Y.__readFormat=C.format,Y.__readType=C.type,Y.__formatReadable=z.textureFormatReadable(C.format),Y.__typeReadable=z.textureTypeReadable(C.type)),Y}this.readRenderTargetPixels=function(C,Y,pe,re,oe,ke,qe,Fe=0){if(!(C&&C.isWebGLRenderTarget)){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Xe=ce.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&qe!==void 0&&(Xe=Xe[qe]),Xe){T.bindFramebuffer(q.FRAMEBUFFER,Xe);try{const We=C.textures[Fe],mt=We.format,bt=We.type;C.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+Fe);const Ze=eo(We);if(Ze.__formatReadable===!1){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ze.__typeReadable===!1){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Y>=0&&Y<=C.width-re&&pe>=0&&pe<=C.height-oe&&q.readPixels(Y,pe,re,oe,Ie.convert(mt),Ie.convert(bt),ke)}finally{const We=le!==null?ce.get(le).__webglFramebuffer:null;T.bindFramebuffer(q.FRAMEBUFFER,We)}}},this.readRenderTargetPixelsAsync=async function(C,Y,pe,re,oe,ke,qe,Fe=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Xe=ce.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&qe!==void 0&&(Xe=Xe[qe]),Xe)if(Y>=0&&Y<=C.width-re&&pe>=0&&pe<=C.height-oe){T.bindFramebuffer(q.FRAMEBUFFER,Xe);const We=C.textures[Fe],mt=We.format,bt=We.type;C.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+Fe);const Ze=eo(We);if(Ze.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ze.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const It=q.createBuffer();q.bindBuffer(q.PIXEL_PACK_BUFFER,It),q.bufferData(q.PIXEL_PACK_BUFFER,ke.byteLength,q.STREAM_READ),q.readPixels(Y,pe,re,oe,Ie.convert(mt),Ie.convert(bt),0),q.bindBuffer(q.PIXEL_PACK_BUFFER,null);const $t=le!==null?ce.get(le).__webglFramebuffer:null;T.bindFramebuffer(q.FRAMEBUFFER,$t);const Qt=q.fenceSync(q.SYNC_GPU_COMMANDS_COMPLETE,0);return q.flush(),await Ab(q,Qt,4),q.bindBuffer(q.PIXEL_PACK_BUFFER,It),q.getBufferSubData(q.PIXEL_PACK_BUFFER,0,ke),q.bindBuffer(q.PIXEL_PACK_BUFFER,null),q.deleteBuffer(It),q.deleteSync(Qt),ke}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,Y=null,pe=0){const re=Math.pow(2,-pe),oe=Math.floor(C.image.width*re),ke=Math.floor(C.image.height*re),qe=Y!==null?Y.x:0,Fe=Y!==null?Y.y:0;me.setTexture2D(C,0),q.copyTexSubImage2D(q.TEXTURE_2D,pe,0,0,qe,Fe,oe,ke),T.unbindTexture()},this.copyTextureToTexture=function(C,Y,pe=null,re=null,oe=0,ke=0){let qe,Fe,Xe,We,mt,bt,Ze,It,$t;const Qt=C.isCompressedTexture?C.mipmaps[ke]:C.image;if(pe!==null)qe=pe.max.x-pe.min.x,Fe=pe.max.y-pe.min.y,Xe=pe.isBox3?pe.max.z-pe.min.z:1,We=pe.min.x,mt=pe.min.y,bt=pe.isBox3?pe.min.z:0;else{const nn=Math.pow(2,-oe);qe=Math.floor(Qt.width*nn),Fe=Math.floor(Qt.height*nn),C.isDataArrayTexture?Xe=Qt.depth:C.isData3DTexture?Xe=Math.floor(Qt.depth*nn):Xe=1,We=0,mt=0,bt=0}re!==null?(Ze=re.x,It=re.y,$t=re.z):(Ze=0,It=0,$t=0);const St=Ie.convert(Y.format),pn=Ie.convert(Y.type);let Ye;Y.isData3DTexture?(me.setTexture3D(Y,0),Ye=q.TEXTURE_3D):Y.isDataArrayTexture||Y.isCompressedArrayTexture?(me.setTexture2DArray(Y,0),Ye=q.TEXTURE_2D_ARRAY):(me.setTexture2D(Y,0),Ye=q.TEXTURE_2D),T.activeTexture(q.TEXTURE0),T.pixelStorei(q.UNPACK_FLIP_Y_WEBGL,Y.flipY),T.pixelStorei(q.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),T.pixelStorei(q.UNPACK_ALIGNMENT,Y.unpackAlignment);const Sn=T.getParameter(q.UNPACK_ROW_LENGTH),yt=T.getParameter(q.UNPACK_IMAGE_HEIGHT),Vn=T.getParameter(q.UNPACK_SKIP_PIXELS),oi=T.getParameter(q.UNPACK_SKIP_ROWS),Gn=T.getParameter(q.UNPACK_SKIP_IMAGES);T.pixelStorei(q.UNPACK_ROW_LENGTH,Qt.width),T.pixelStorei(q.UNPACK_IMAGE_HEIGHT,Qt.height),T.pixelStorei(q.UNPACK_SKIP_PIXELS,We),T.pixelStorei(q.UNPACK_SKIP_ROWS,mt),T.pixelStorei(q.UNPACK_SKIP_IMAGES,bt);const Ia=C.isDataArrayTexture||C.isData3DTexture,Ht=Y.isDataArrayTexture||Y.isData3DTexture;if(C.isDepthTexture){const nn=ce.get(C),vi=ce.get(Y),qt=ce.get(nn.__renderTarget),Wi=ce.get(vi.__renderTarget);T.bindFramebuffer(q.READ_FRAMEBUFFER,qt.__webglFramebuffer),T.bindFramebuffer(q.DRAW_FRAMEBUFFER,Wi.__webglFramebuffer);for(let Di=0;Di<Xe;Di++)Ia&&(q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,ce.get(C).__webglTexture,oe,bt+Di),q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,ce.get(Y).__webglTexture,ke,$t+Di)),q.blitFramebuffer(We,mt,qe,Fe,Ze,It,qe,Fe,q.DEPTH_BUFFER_BIT,q.NEAREST);T.bindFramebuffer(q.READ_FRAMEBUFFER,null),T.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else if(oe!==0||C.isRenderTargetTexture||ce.has(C)){const nn=ce.get(C),vi=ce.get(Y);T.bindFramebuffer(q.READ_FRAMEBUFFER,k),T.bindFramebuffer(q.DRAW_FRAMEBUFFER,W);for(let qt=0;qt<Xe;qt++)Ia?q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,nn.__webglTexture,oe,bt+qt):q.framebufferTexture2D(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,nn.__webglTexture,oe),Ht?q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,vi.__webglTexture,ke,$t+qt):q.framebufferTexture2D(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,vi.__webglTexture,ke),oe!==0?q.blitFramebuffer(We,mt,qe,Fe,Ze,It,qe,Fe,q.COLOR_BUFFER_BIT,q.NEAREST):Ht?q.copyTexSubImage3D(Ye,ke,Ze,It,$t+qt,We,mt,qe,Fe):q.copyTexSubImage2D(Ye,ke,Ze,It,We,mt,qe,Fe);T.bindFramebuffer(q.READ_FRAMEBUFFER,null),T.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else Ht?C.isDataTexture||C.isData3DTexture?q.texSubImage3D(Ye,ke,Ze,It,$t,qe,Fe,Xe,St,pn,Qt.data):Y.isCompressedArrayTexture?q.compressedTexSubImage3D(Ye,ke,Ze,It,$t,qe,Fe,Xe,St,Qt.data):q.texSubImage3D(Ye,ke,Ze,It,$t,qe,Fe,Xe,St,pn,Qt):C.isDataTexture?q.texSubImage2D(q.TEXTURE_2D,ke,Ze,It,qe,Fe,St,pn,Qt.data):C.isCompressedTexture?q.compressedTexSubImage2D(q.TEXTURE_2D,ke,Ze,It,Qt.width,Qt.height,St,Qt.data):q.texSubImage2D(q.TEXTURE_2D,ke,Ze,It,qe,Fe,St,pn,Qt);T.pixelStorei(q.UNPACK_ROW_LENGTH,Sn),T.pixelStorei(q.UNPACK_IMAGE_HEIGHT,yt),T.pixelStorei(q.UNPACK_SKIP_PIXELS,Vn),T.pixelStorei(q.UNPACK_SKIP_ROWS,oi),T.pixelStorei(q.UNPACK_SKIP_IMAGES,Gn),ke===0&&Y.generateMipmaps&&q.generateMipmap(Ye),T.unbindTexture()},this.initRenderTarget=function(C){ce.get(C).__webglFramebuffer===void 0&&me.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?me.setTextureCube(C,0):C.isData3DTexture?me.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?me.setTexture2DArray(C,0):me.setTexture2D(C,0),T.unbindTexture()},this.resetState=function(){B=0,H=0,le=null,T.reset(),He.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return na}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const i=this.getContext();i.drawingBufferColorSpace=Dt._getDrawingBufferColorSpace(e),i.unpackColorSpace=Dt._getUnpackColorSpace()}}class D2 extends Up{constructor(e){super(e),this.littleEndian=!0}load(e,i,s,l){const c=this,f=new RE(c.manager);f.setPath(c.path),f.setResponseType("arraybuffer"),f.setRequestHeader(c.requestHeader),f.setWithCredentials(c.withCredentials),f.load(e,function(p){try{i(c.parse(p))}catch(m){l?l(m):console.error(m),c.manager.itemError(e)}},s,l)}_getDataView(e,i,s,l){switch(s){case"F":return l===8?e.getFloat64(i,this.littleEndian):e.getFloat32(i,this.littleEndian);case"I":return l===1?e.getInt8(i):l===2?e.getInt16(i,this.littleEndian):e.getInt32(i,this.littleEndian);case"U":return l===1?e.getUint8(i):l===2?e.getUint16(i,this.littleEndian):e.getUint32(i,this.littleEndian)}}parse(e){function i(x,M){const R=x.length,y=new Uint8Array(M);let S=0,O=0,D,w,P;do if(D=x[S++],D<32){if(D++,O+D>M)throw new Error("THREE.PCDLoader: Output buffer is not large enough");if(S+D>R)throw new Error("THREE.PCDLoader: Invalid compressed data");do y[O++]=x[S++];while(--D)}else{if(w=D>>5,P=O-((D&31)<<8)-1,S>=R)throw new Error("THREE.PCDLoader: Invalid compressed data");if(w===7&&(w+=x[S++],S>=R))throw new Error("THREE.PCDLoader: Invalid compressed data");if(P-=x[S++],O+w+2>M)throw new Error("THREE.PCDLoader: Output buffer is not large enough");if(P<0)throw new Error("THREE.PCDLoader: Invalid compressed data");if(P>=O)throw new Error("THREE.PCDLoader: Invalid compressed data");do y[O++]=y[P++];while(--w+2)}while(S<R);return y}function s(x){const M={},R=new Uint8Array(x);let y="",S="",O=0,D=!1;const w=R.length;for(;O<w&&D===!1;){const E=String.fromCharCode(R[O++]);E===`
`||E==="\r"?(S.trim().toLowerCase().startsWith("data")&&(D=!0),S=""):S+=E,y+=E}const P=y.search(/[\r\n]DATA\s(\S*)\s/i),N=/[\r\n]DATA\s(\S*)\s/i.exec(y.slice(P-1));if(M.data=N[1],M.headerLen=N[0].length+P,M.str=y.slice(0,M.headerLen),M.str=M.str.replace(/^#.*/gm,""),M.version=/^VERSION (.*)/im.exec(M.str),M.fields=/^FIELDS (.*)/im.exec(M.str),M.size=/^SIZE (.*)/im.exec(M.str),M.type=/^TYPE (.*)/im.exec(M.str),M.count=/^COUNT (.*)/im.exec(M.str),M.width=/^WIDTH (.*)/im.exec(M.str),M.height=/^HEIGHT (.*)/im.exec(M.str),M.viewpoint=/^VIEWPOINT (.*)/im.exec(M.str),M.points=/^POINTS (.*)/im.exec(M.str),M.version!==null&&(M.version=parseFloat(M.version[1])),M.fields=M.fields!==null?M.fields[1].split(" "):[],M.type!==null&&(M.type=M.type[1].split(" ")),M.width!==null&&(M.width=parseInt(M.width[1])),M.height!==null&&(M.height=parseInt(M.height[1])),M.viewpoint!==null&&(M.viewpoint=M.viewpoint[1]),M.points!==null&&(M.points=parseInt(M.points[1],10)),M.points===null&&(M.points=M.width*M.height),M.size!==null&&(M.size=M.size[1].split(" ").map(function(E){return parseInt(E,10)})),M.count!==null)M.count=M.count[1].split(" ").map(function(E){return parseInt(E,10)});else{M.count=[];for(let E=0,F=M.fields.length;E<F;E++)M.count.push(1)}M.offset={};let I=0;for(let E=0,F=M.fields.length;E<F;E++)M.data==="ascii"?M.offset[M.fields[E]]=E:(M.offset[M.fields[E]]=I,I+=M.size[E]*M.count[E]);return M.rowSize=I,M}const l=s(e),c=[],f=[],p=[],m=[],h=[],_=new Lt;if(l.data==="ascii"){const x=l.offset,y=new TextDecoder().decode(e).slice(l.headerLen).split(`
`);for(let S=0,O=y.length;S<O;S++){if(y[S]==="")continue;const D=y[S].split(" ");if(x.x!==void 0&&(c.push(parseFloat(D[x.x])),c.push(parseFloat(D[x.y])),c.push(parseFloat(D[x.z]))),x.rgb!==void 0){const w=l.fields.findIndex(X=>X==="rgb"),P=l.type[w],N=parseFloat(D[x.rgb]);let I=N;if(P==="F"){const X=new Float32Array(1);X[0]=N,I=new Int32Array(X.buffer)[0]}const E=(I>>16&255)/255,F=(I>>8&255)/255,G=(I>>0&255)/255;_.setRGB(E,F,G,Yn),p.push(_.r,_.g,_.b)}x.normal_x!==void 0&&(f.push(parseFloat(D[x.normal_x])),f.push(parseFloat(D[x.normal_y])),f.push(parseFloat(D[x.normal_z]))),x.intensity!==void 0&&m.push(parseFloat(D[x.intensity])),x.label!==void 0&&h.push(parseInt(D[x.label]))}}if(l.data==="binary_compressed"){const x=new Uint32Array(e.slice(l.headerLen,l.headerLen+8)),M=x[0],R=x[1],y=i(new Uint8Array(e,l.headerLen+8,M),R),S=new DataView(y.buffer),O=l.offset;for(let D=0;D<l.points;D++){if(O.x!==void 0){const w=l.fields.indexOf("x"),P=l.fields.indexOf("y"),N=l.fields.indexOf("z");c.push(this._getDataView(S,l.points*O.x+l.size[w]*D,l.type[w],l.size[w])),c.push(this._getDataView(S,l.points*O.y+l.size[P]*D,l.type[P],l.size[P])),c.push(this._getDataView(S,l.points*O.z+l.size[N]*D,l.type[N],l.size[N]))}if(O.rgb!==void 0){const w=l.fields.indexOf("rgb"),P=S.getUint8(l.points*O.rgb+l.size[w]*D+2)/255,N=S.getUint8(l.points*O.rgb+l.size[w]*D+1)/255,I=S.getUint8(l.points*O.rgb+l.size[w]*D+0)/255;_.setRGB(P,N,I,Yn),p.push(_.r,_.g,_.b)}if(O.normal_x!==void 0){const w=l.fields.indexOf("normal_x"),P=l.fields.indexOf("normal_y"),N=l.fields.indexOf("normal_z");f.push(this._getDataView(S,l.points*O.normal_x+l.size[w]*D,l.type[w],l.size[w])),f.push(this._getDataView(S,l.points*O.normal_y+l.size[P]*D,l.type[P],l.size[P])),f.push(this._getDataView(S,l.points*O.normal_z+l.size[N]*D,l.type[N],l.size[N]))}if(O.intensity!==void 0){const w=l.fields.indexOf("intensity");m.push(this._getDataView(S,l.points*O.intensity+l.size[w]*D,l.type[w],l.size[w]))}if(O.label!==void 0){const w=l.fields.indexOf("label");h.push(this._getDataView(S,l.points*O.label+l.size[w]*D,l.type[w],l.size[w]))}}}if(l.data==="binary"){const x=new DataView(e,l.headerLen),M=l.offset;for(let R=0,y=0;R<l.points;R++,y+=l.rowSize){if(M.x!==void 0){const S=l.fields.indexOf("x"),O=l.fields.indexOf("y"),D=l.fields.indexOf("z");c.push(this._getDataView(x,y+M.x,l.type[S],l.size[S])),c.push(this._getDataView(x,y+M.y,l.type[O],l.size[O])),c.push(this._getDataView(x,y+M.z,l.type[D],l.size[D]))}if(M.rgb!==void 0){const S=x.getUint8(y+M.rgb+2)/255,O=x.getUint8(y+M.rgb+1)/255,D=x.getUint8(y+M.rgb+0)/255;_.setRGB(S,O,D,Yn),p.push(_.r,_.g,_.b)}if(M.normal_x!==void 0){const S=l.fields.indexOf("normal_x"),O=l.fields.indexOf("normal_y"),D=l.fields.indexOf("normal_z");f.push(this._getDataView(x,y+M.normal_x,l.type[S],l.size[S])),f.push(this._getDataView(x,y+M.normal_y,l.type[O],l.size[O])),f.push(this._getDataView(x,y+M.normal_z,l.type[D],l.size[D]))}if(M.intensity!==void 0){const S=l.fields.indexOf("intensity");m.push(this._getDataView(x,y+M.intensity,l.type[S],l.size[S]))}if(M.label!==void 0){const S=l.fields.indexOf("label");h.push(this._getDataView(x,y+M.label,l.type[S],l.size[S]))}}}const v=new _i;c.length>0&&v.setAttribute("position",new Hn(c,3)),f.length>0&&v.setAttribute("normal",new Hn(f,3)),p.length>0&&v.setAttribute("color",new Hn(p,3)),m.length>0&&v.setAttribute("intensity",new Hn(m,1)),h.length>0&&v.setAttribute("label",new cE(h,1)),v.computeBoundingSphere();const g=new Lx({size:.005});return p.length>0&&(g.vertexColors=!0),new _E(v,g)}}const su={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Zr{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const L2=new Op(-1,1,1,-1,0,1);class U2 extends _i{constructor(){super(),this.setAttribute("position",new Hn([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Hn([0,2,0,0,2,0],2))}}const O2=new U2;class Mu{constructor(e){this._mesh=new Gi(O2,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,L2)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class P2 extends Zr{constructor(e,i="tDiffuse"){super(),this.textureID=i,this.uniforms=null,this.material=null,e instanceof Rn?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ll.clone(e.uniforms),this.material=new Rn({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Mu(this.material)}render(e,i,s){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=s.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Iv extends Zr{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,s){const l=e.getContext(),c=e.state;c.buffers.color.setMask(!1),c.buffers.depth.setMask(!1),c.buffers.color.setLocked(!0),c.buffers.depth.setLocked(!0);let f,p;this.inverse?(f=0,p=1):(f=1,p=0),c.buffers.stencil.setTest(!0),c.buffers.stencil.setOp(l.REPLACE,l.REPLACE,l.REPLACE),c.buffers.stencil.setFunc(l.ALWAYS,f,4294967295),c.buffers.stencil.setClear(p),c.buffers.stencil.setLocked(!0),e.setRenderTarget(s),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),c.buffers.color.setLocked(!1),c.buffers.depth.setLocked(!1),c.buffers.color.setMask(!0),c.buffers.depth.setMask(!0),c.buffers.stencil.setLocked(!1),c.buffers.stencil.setFunc(l.EQUAL,1,4294967295),c.buffers.stencil.setOp(l.KEEP,l.KEEP,l.KEEP),c.buffers.stencil.setLocked(!0)}}class I2 extends Zr{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class F2{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const s=e.getSize(new st);this._width=s.width,this._height=s.height,i=new On(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:kn}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new P2(su),this.copyPass.material.blending=ia,this.timer=new DE}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const i=this.renderer.getRenderTarget();let s=!1;for(let l=0,c=this.passes.length;l<c;l++){const f=this.passes[l];if(f.enabled!==!1){if(f.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(l),f.render(this.renderer,this.writeBuffer,this.readBuffer,e,s),f.needsSwap){if(s){const p=this.renderer.getContext(),m=this.renderer.state.buffers.stencil;m.setFunc(p.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),m.setFunc(p.EQUAL,1,4294967295)}this.swapBuffers()}Iv!==void 0&&(f instanceof Iv?s=!0:f instanceof I2&&(s=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new st);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const s=this._width*this._pixelRatio,l=this._height*this._pixelRatio;this.renderTarget1.setSize(s,l),this.renderTarget2.setSize(s,l);for(let c=0;c<this.passes.length;c++)this.passes[c].setSize(s,l)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}const Yc={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class B2 extends Zr{constructor(){super(),this.isOutputPass=!0,this.uniforms=ll.clone(Yc.uniforms),this.material=new Ix({name:Yc.name,uniforms:this.uniforms,vertexShader:Yc.vertexShader,fragmentShader:Yc.fragmentShader}),this._fsQuad=new Mu(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,s){this.uniforms.tDiffuse.value=s.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Dt.getTransfer(this._outputColorSpace)===Gt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===pp?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===mp?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===gp?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===_p?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===xp?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Sp?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===vp&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class z2 extends Zr{constructor(e,i,s=null,l=null,c=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=s,this.clearColor=l,this.clearAlpha=c,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Lt}render(e,i,s){const l=e.autoClear;e.autoClear=!1;let c,f;this.overrideMaterial!==null&&(f=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(c=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:s),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(c),this.overrideMaterial!==null&&(this.scene.overrideMaterial=f),e.autoClear=l}}const H2={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Lt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Wr extends Zr{constructor(e,i=1,s,l){super(),this.strength=i,this.radius=s,this.threshold=l,this.resolution=e!==void 0?new st(e.x,e.y):new st(256,256),this.clearColor=new Lt(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let c=Math.round(this.resolution.x/2),f=Math.round(this.resolution.y/2);this.renderTargetBright=new On(c,f,{type:kn,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let _=0;_<this.nMips;_++){const v=new On(c,f,{type:kn,depthBuffer:!1});v.texture.name="UnrealBloomPass.h"+_,v.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(v);const g=new On(c,f,{type:kn,depthBuffer:!1});g.texture.name="UnrealBloomPass.v"+_,g.texture.generateMipmaps=!1,this.renderTargetsVertical.push(g),c=Math.round(c/2),f=Math.round(f/2)}const p=H2;this.highPassUniforms=ll.clone(p.uniforms),this.highPassUniforms.luminosityThreshold.value=l,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Rn({uniforms:this.highPassUniforms,vertexShader:p.vertexShader,fragmentShader:p.fragmentShader}),this.separableBlurMaterials=[];const m=[6,10,14,18,22];c=Math.round(this.resolution.x/2),f=Math.round(this.resolution.y/2);for(let _=0;_<this.nMips;_++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(m[_])),this.separableBlurMaterials[_].uniforms.invSize.value=new st(1/c,1/f),c=Math.round(c/2),f=Math.round(f/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=i,this.compositeMaterial.uniforms.bloomRadius.value=.1;const h=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=h,this.bloomTintColors=[new ae(1,1,1),new ae(1,1,1),new ae(1,1,1),new ae(1,1,1),new ae(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ll.clone(su.uniforms),this.blendMaterial=new Rn({uniforms:this.copyUniforms,vertexShader:su.vertexShader,fragmentShader:su.fragmentShader,premultipliedAlpha:!0,blending:Mh,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Lt,this._oldClearAlpha=1,this._basic=new Lp,this._fsQuad=new Mu(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,i){let s=Math.round(e/2),l=Math.round(i/2);this.renderTargetBright.setSize(s,l);for(let c=0;c<this.nMips;c++)this.renderTargetsHorizontal[c].setSize(s,l),this.renderTargetsVertical[c].setSize(s,l),this.separableBlurMaterials[c].uniforms.invSize.value=new st(1/s,1/l),s=Math.round(s/2),l=Math.round(l/2)}render(e,i,s,l,c){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const f=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),c&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=s.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=s.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let p=this.renderTargetBright;for(let m=0;m<this.nMips;m++)this._fsQuad.material=this.separableBlurMaterials[m],this.separableBlurMaterials[m].uniforms.colorTexture.value=p.texture,this.separableBlurMaterials[m].uniforms.direction.value=Wr.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[m]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[m].uniforms.colorTexture.value=this.renderTargetsHorizontal[m].texture,this.separableBlurMaterials[m].uniforms.direction.value=Wr.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[m]),e.clear(),this._fsQuad.render(e),p=this.renderTargetsVertical[m];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,c&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(s),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=f}_getSeparableBlurMaterial(e){const i=[],s=e/3;for(let f=0;f<e;f++)i.push(.39894*Math.exp(-.5*f*f/(s*s))/s);const l=[],c=[];for(let f=1;f<e;f+=2){const p=i[f],m=f+1<e?i[f+1]:0,h=p+m;l.push((f*p+(f+1)*m)/h),c.push(h)}return new Rn({defines:{KERNEL_PAIRS:l.length},uniforms:{colorTexture:{value:null},invSize:{value:new st(.5,.5)},direction:{value:new st(.5,.5)},centerWeight:{value:i[0]},gaussianOffsets:{value:l},gaussianWeights:{value:c}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new Rn({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}}Wr.BlurDirectionX=new st(1,0);Wr.BlurDirectionY=new st(0,1);const k2=r=>r<=.04045?r/12.92:((r+.055)/1.055)**2.4,V2=r=>r<=.0031308?12.92*r:1.055*r**(1/2.4)-.055;function G2(r){return r.map(({pos:e,hex:i})=>{const s=parseInt(i.slice(1),16),l=[(s>>16&255)/255,(s>>8&255)/255,(s&255)/255];return[e,l]})}function X2(r){const[e,i,s]=r.map(k2),l=Math.cbrt(.4122214708*e+.5363325363*i+.0514459929*s),c=Math.cbrt(.2119034982*e+.6806995451*i+.1073969566*s),f=Math.cbrt(.0883024619*e+.2817188376*i+.6299787005*s);return[.2104542553*l+.793617785*c-.0040720468*f,1.9779984951*l-2.428592205*c+.4505937099*f,.0259040371*l+.7827717662*c-.808675766*f]}function W2(r,e,i){const s=e*Math.cos(i),l=e*Math.sin(i),c=(r+.3963377774*s+.2158037573*l)**3,f=(r-.1055613458*s-.0638541728*l)**3,p=(r-.0894841775*s-1.291485548*l)**3;return[4.0767416621*c-3.3077115913*f+.2309699292*p,-1.2684380046*c+2.6097574011*f-.3413193965*p,-.0041960863*c-.7034186147*f+1.707614701*p]}function q2(r,e){return r.map(([i,s])=>{const[l,c,f]=X2(s),p=W2(l,Math.hypot(c,f)*e,Math.atan2(f,c)).map(m=>V2(Math.min(1,Math.max(0,m))));return[i,p]})}function Y2(){try{const r=document.createElement("canvas");return!!(r.getContext("webgl2",{failIfMajorPerformanceCaveat:!1})||r.getContext("webgl",{failIfMajorPerformanceCaveat:!1}))}catch{return!1}}function j2(r,e,i){const l=i*(e.max.y-e.min.y),c=e.max.y-l,f=new Float32Array(48).fill(1/0),p=new Float32Array(48).fill(-1/0);for(let h=0;h<r.length;h+=3){if(r[h+1]<c)continue;const _=Math.min(47,Math.floor((r[h+1]-c)/l*48));f[_]=Math.min(f[_],r[h]),p[_]=Math.max(p[_],r[h])}const m=[];for(let h=0;h<48;h++)f[h]<=p[h]&&m.push((f[h]+p[h])/2);return m.sort((h,_)=>h-_),m[m.length>>1]??0}async function K2(r,e){const{geometry:i}=await new D2().loadAsync(r);i.rotateX(Math.PI),i.rotateY(e.faceYaw),i.rotateX(e.facePitch),i.computeBoundingBox();const s=i.boundingBox;if(!s)throw new Error("PCD geometry missing bounding box");const l=s.getCenter(new ae),c=i.getAttribute("position");l.x=j2(c.array,s,e.headShare),i.translate(-l.x,-l.y,-l.z);const f=new Float32Array(c.array);return i.dispose(),f}const fh=r=>r.toFixed(4);function Fv(r,e){const i=l=>`vec3(${l.map(fh).join(", ")})`,s=e.slice(1).map(([l,c],f)=>`  c = mix(c, ${i(c)}, clamp((t - ${fh(e[f][0]/100)}) / ${fh((l-e[f][0])/100)}, 0., 1.));`).join(`
`);return`vec3 ${r}(float t){
  vec3 c = ${i(e[0][1])};
${s}
  return c;
}`}function Z2(r,e){const i=G2(e.goldenStops),s=q2(i,e.saturation);return new Rn({uniforms:r,side:ta,vertexShader:`
attribute vec3 aHome;
attribute vec2 aRef;
uniform sampler2D uState, uFlow;
uniform vec2 uViewport, uOrigin, uCenter;
uniform float uUnits, uSize, uStreak, uSpan, uRadius, uScatter, uTime;
varying float vTail, vFade, vInk, vDrop;
varying vec2 vNdc;
varying vec3 vGrad, vTouched;
${Fv("ramp",s)}
${Fv("touched",i)}
void main(){
  vec4 st = texture2D(uState, aRef);
  vec3 r = fract(sin(vec3(dot(aRef, vec2(12.9898, 78.233)), dot(aRef, vec2(39.3468, 11.135)), dot(aRef, vec2(73.156, 52.235)))) * vec3(43758.5453, 24634.6345, 9631.7453));
  float k = uScatter * uScatter;
  vec3 fling = normalize(r - .5 + 1e-3) * (.35 + .65 * r.x) * ${e.scatter.toFixed(3)};
  vec3 drift = vec3(sin(uTime * .7 + r.y * 6.2832), cos(uTime * .6 + r.z * 6.2832), 0.) * ${e.drift.toFixed(3)};
  vDrop = step(1. - uScatter * ${e.dustRatio.toFixed(2)}, r.z);
  vec3 p = aHome + vec3(st.xy * uUnits, 0.) + (fling + drift) * k;
  mat4 mvp = projectionMatrix * modelViewMatrix;
  vec4 c = mvp * vec4(p, 1.);
  vec4 c2 = c + mvp * vec4(st.zw * uUnits, 0., 0.);
  vec2 v = (c2.xy / c2.w - c.xy / c.w) * .5 * uViewport;
  float sp = length(v);
  vec2 dir = sp > 1e-3 ? v / sp : vec2(1., 0.);
  float len = min(sp * 1.25, 18.) * uStreak;
  float h = uSize * (1. + uScatter * ${e.dustSize.toFixed(2)}) / (2. * c.w) * .5 * uViewport.y;
  vFade = smoothstep(0., 1.5, len);
  vec2 axis = normalize(mix(vec2(1., 0.), dir * sign(dir.x + 1e-6), vFade));
  vec2 lc = position.xy * vec2(h + len * .5, h);
  vec2 off = axis * lc.x + vec2(-axis.y, axis.x) * lc.y - dir * len * .5;
  vTail = (dot(off, -dir) - h) / max(len, 1e-3);
  c.xy += off / (.5 * uViewport) * c.w;
  gl_Position = c;
  vNdc = c.xy / c.w;

  float t = distance(aHome.xy, uCenter) / uRadius;
  vGrad = ramp(t);
  vTouched = touched(t);
  vInk = clamp(texture2D(uFlow, clamp((p.xy - uOrigin) / uSpan, 0., 1.)).w, 0., 1.);
}`,fragmentShader:`
uniform float uGrain, uDim, uHeadR;
uniform vec2 uHead, uViewport;
varying float vTail, vFade, vInk, vDrop;
varying vec2 vNdc;
varying vec3 vGrad, vTouched;
float hash(vec2 p, vec2 k, float m){ return fract(sin(dot(p, k)) * m); }
vec3 overlay(vec3 b, vec3 s){ return mix(2. * b * s, 1. - 2. * (1. - b) * (1. - s), step(.5, b)); }
vec3 linear(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
void main(){
  if (vDrop > .5 || clamp(vTail, 0., 1.) * .55 * vFade > hash(gl_FragCoord.xy, vec2(12.9898, 78.233), 43758.5453)) discard;
  vec3 col = mix(vGrad, vTouched, vInk * ${e.touchStrength.toFixed(2)});
  col = mix(col, overlay(col, vec3(hash(gl_FragCoord.xy, vec2(39.3468, 11.135), 24634.6345))), uGrain);
  float r = length((vNdc - uHead) * vec2(uViewport.x / uViewport.y, 1.)) / uHeadR;
  float edge = smoothstep(.3, 1.3, r);
  float dir = -clamp(uHead.x / .3, -1., 1.);
  float side = smoothstep(-.2, 1., dir * (vNdc.x - uHead.x));
  col *= (1. - uDim * ${e.veilFace.toFixed(2)}) * (1. - uDim * ${e.veilEdge.toFixed(2)} * edge) * (1. - uDim * ${e.veilSide.toFixed(2)} * side);
  gl_FragColor = vec4(linear(col), 1.);
  #include <colorspace_fragment>
}`})}function Bv(r){r.dataset.webglFallback="true";const e={fallback:!0,renderer:null,scene:null,camera:null,rig:null,points:null,uniforms:null,bloom:null,ready:null,home:null,pointCount:0,box:null,texSide:0,head:new ae(0,ks.cloud.headY,0),unitsPerPx:0,localPerPx:0,heroY:0,pose:null,headNdc:new st,headPx:{w:0,h:0},onPlace:null,stageBox:{s:1,tx:0,ty:0},framed:!1,render:()=>{},place:()=>{},dispose:()=>{delete r.dataset.webglFallback}};return e.ready=Promise.resolve(e),e}function Q2(r,e=ks.cloud,i){if(!Y2())return i?.(),Bv(r);let s;try{s=new N2({antialias:!1,alpha:!0})}catch{return i?.(),Bv(r)}delete r.dataset.webglFallback,s.setPixelRatio(Math.min(window.devicePixelRatio,2)),s.setClearColor(0,0),r.appendChild(s.domElement);const l=new iE,c=new Ci(e.fov,1,.01,40),f=new Jo;f.rotation.order="YXZ",l.add(f);const p=new vu(new Float32Array(4),1,1,jn,ii);p.needsUpdate=!0;const m={uState:{value:p},uFlow:{value:p},uOrigin:{value:new st},uSpan:{value:1},uUnits:{value:1},uSize:{value:e.pointSize},uStreak:{value:e.streak},uViewport:{value:new st(1,1)},uCenter:{value:new st(0,e.headY)},uRadius:{value:e.radius},uGrain:{value:e.grain},uScatter:{value:0},uDim:{value:0},uHead:{value:new st},uHeadR:{value:1},uTime:{value:0}};let h=!1;const _=new On(1,1,{type:kn}),v=new F2(s,_),g=new Wr(new st(1,1),e.glowStrength,e.glowRadius,e.glowThreshold),x=g.compositeMaterial;x.fragmentShader=x.fragmentShader.replace("vec3 bloom = 3.0 * bloomStrength * (","vec3 bloom = 3.0 * (").replace("float bloomAlpha",`float lum = max( dot( bloom, vec3( .2126, .7152, .0722 ) ), 1e-5 );
       bloom = bloomStrength * bloom * ( pow( lum, ${e.glowGamma.toFixed(2)} ) / lum );
       float bloomAlpha`),x.needsUpdate=!0;const M=()=>s.getPixelRatio();if(typeof g._getSeparableBlurMaterial=="function"){const W=[3,5,7,9,11];g.separableBlurMaterials.forEach((B,H)=>{B.dispose(),g.separableBlurMaterials[H]=g._getSeparableBlurMaterial(W[H])})}const R=new st(1,1);g.highPassUniforms.uSrc={value:R},g.materialHighPassFilter.fragmentShader=g.materialHighPassFilter.fragmentShader.replace("uniform sampler2D tDiffuse;",`uniform sampler2D tDiffuse;
uniform vec2 uSrc;`).replace("vec4 texel = texture2D( tDiffuse, vUv );",`vec4 texel = .25 * ( texture2D( tDiffuse, vUv + uSrc * vec2( -1., -1. ) ) + texture2D( tDiffuse, vUv + uSrc * vec2( 1., -1. ) )
         + texture2D( tDiffuse, vUv + uSrc * vec2( -1., 1. ) ) + texture2D( tDiffuse, vUv + uSrc * vec2( 1., 1. ) ) );`),g.materialHighPassFilter.needsUpdate=!0;const y=g.setSize.bind(g);g.setSize=(W,B)=>{const H=M();y(Math.round(W/H),Math.round(B/H)),R.set(H/2/W,H/2/B)};const S=new B2;S.material.fragmentShader=S.material.fragmentShader.replace(/#ifdef SRGB_TRANSFER[\s\S]*?#endif/,W=>`${W}
gl_FragColor.a = max( gl_FragColor.a, max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) ) );`),v.addPass(new z2(l,c)),v.addPass(g),v.addPass(S);const O=new ae,D=new ae,w=new ae,P=new st;let N=[0,0,0],I=0;function E(){h||k.fallback||v.render()}function F(W,B=[0,0,0],H=0){if(k.pose=W,N=B,I=H,!k.box)return;const{x:le,y:te,scale:ie,yaw:U,pitch:J,roll:he}=W;f.scale.setScalar(ie),f.rotation.set(J+B[0]*H,U+B[1]*H,he+B[2]*H),D.copy(O).multiplyScalar(ie).applyEuler(f.rotation);const be=(c.position.z-D.z)*Math.tan(G_.degToRad(e.fov/2));f.position.set(le*be*c.aspect-D.x,te*be-D.y,0),f.rotation.set(J+B[0],U+B[1],he+B[2]),f.updateMatrixWorld(),k.localPerPx=k.unitsPerPx/ie,m.uUnits.value=k.localPerPx,m.uSize.value=e.pointSize*ie,k.points&&(w.copy(k.head),k.points.localToWorld(w).project(c),k.headNdc.set(w.x,w.y),k.headPx.w=P.x*ie/k.unitsPerPx,k.headPx.h=P.y*ie/k.unitsPerPx,m.uHead.value.copy(k.headNdc),m.uHeadR.value=Math.max(k.headPx.h/r.clientHeight,.001)),k.onPlace?.()}function G(){const W=k.box;if(!W||!r.clientHeight)return;const B=W.getSize(new ae),H=Math.max(B.y/e.size,B.x/(e.wide*c.aspect));c.position.set(0,0,H/2/Math.tan(G_.degToRad(e.fov/2))),c.lookAt(0,0,0),O.set(0,e.headY-W.min.y,0),k.heroY=(-H/2-e.bleed*H+O.y)/(H/2),k.unitsPerPx=H/r.clientHeight,document.documentElement.style.setProperty("--bust-top",`${((1+e.bleed-B.y/H)*100).toFixed(2)}%`),F(k.pose||{x:0,y:k.heroY,scale:1,yaw:0,pitch:0,roll:0},N,I)}function X(){if(h||k.fallback)return;const W=r.clientWidth,B=r.clientHeight;!W||!B||(s.setSize(W,B,!1),v.setPixelRatio(s.getPixelRatio()),v.setSize(W,B),c.aspect=W/B,c.updateProjectionMatrix(),m.uViewport.value.set(W,B),G(),E())}const Q=new ResizeObserver(X);Q.observe(r);const se=W=>{W.preventDefault(),k.fallback=!0,r.dataset.webglFallback="true",i?.()};s.domElement.addEventListener("webglcontextlost",se);const k={fallback:!1,renderer:s,scene:l,camera:c,rig:f,points:null,uniforms:m,bloom:g,ready:null,home:null,pointCount:0,box:null,texSide:0,head:new ae(0,e.headY,0),unitsPerPx:0,localPerPx:0,heroY:0,pose:null,headNdc:new st,headPx:{w:0,h:0},onPlace:null,stageBox:{s:1,tx:0,ty:0},framed:!1,render:E,place:F,dispose(){h||(h=!0,Q.disconnect(),s.domElement.removeEventListener("webglcontextlost",se),k.points&&(k.points.geometry.dispose(),k.points.material.dispose()),p.dispose(),g.dispose(),_.dispose(),v.dispose(),s.dispose(),s.domElement.remove())}};return X(),k.ready=K2(e.modelUrl,e).then(W=>{if(h)return k;const B=W.length/3;k.home=W,k.pointCount=B,k.box=new jr().setFromArray(W);const H=k.box.max.y,le=e.headY-(H-e.headY);let te=1/0,ie=-1/0;for(let be=1;be<W.length;be+=3)W[be]<le||(te=Math.min(te,W[be-1]),ie=Math.max(ie,W[be-1]));P.set(ie-te,H-le),k.texSide=2**Math.ceil(Math.log2(Math.sqrt(B)));const U=new wE;U.setAttribute("position",new Hn([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)),U.setIndex([0,1,2,2,1,3]),U.setAttribute("aHome",new av(W,3));const J=new Float32Array(B*2),he=k.texSide;for(let be=0;be<B;be++)J[be*2]=(be%he+.5)/he,J[be*2+1]=(Math.floor(be/he)+.5)/he;return U.setAttribute("aRef",new av(J,2)),U.instanceCount=B,k.points=new Gi(U,Z2(m,e)),k.points.frustumCulled=!1,k.points.position.y=-k.box.min.y,f.add(k.points),X(),k}).catch(()=>(h||(k.fallback=!0,r.dataset.webglFallback="true",i?.()),k)),k}class J2{constructor(e,i,s){this.variables=[],this.currentTextureIndex=0;let l=ii;const c={passThruTexture:{value:null}},f=h(v(),c),p=new Mu(f);this.setDataType=function(g){return l=g,this},this.addVariable=function(g,x,M){const R=this.createShaderMaterial(x),y={name:g,initialValueTexture:M,material:R,dependencies:null,renderTargets:[],wrapS:null,wrapT:null,minFilter:fn,magFilter:fn};return this.variables.push(y),y},this.setVariableDependencies=function(g,x){g.dependencies=x},this.init=function(){if(s.capabilities.maxVertexTextures===0)return"No support for vertex shader textures.";for(let g=0;g<this.variables.length;g++){const x=this.variables[g];x.renderTargets[0]=this.createRenderTarget(e,i,x.wrapS,x.wrapT,x.minFilter,x.magFilter),x.renderTargets[1]=this.createRenderTarget(e,i,x.wrapS,x.wrapT,x.minFilter,x.magFilter),this.renderTexture(x.initialValueTexture,x.renderTargets[0]),this.renderTexture(x.initialValueTexture,x.renderTargets[1]);const M=x.material,R=M.uniforms;if(x.dependencies!==null)for(let y=0;y<x.dependencies.length;y++){const S=x.dependencies[y];if(S.name!==x.name){let O=!1;for(let D=0;D<this.variables.length;D++)if(S.name===this.variables[D].name){O=!0;break}if(!O)return"Variable dependency not found. Variable="+x.name+", dependency="+S.name}R[S.name]={value:null},M.fragmentShader=`
uniform sampler2D `+S.name+`;
`+M.fragmentShader}}return this.currentTextureIndex=0,null},this.compute=function(){const g=this.currentTextureIndex,x=this.currentTextureIndex===0?1:0;for(let M=0,R=this.variables.length;M<R;M++){const y=this.variables[M];if(y.dependencies!==null){const S=y.material.uniforms;for(let O=0,D=y.dependencies.length;O<D;O++){const w=y.dependencies[O];S[w.name].value=w.renderTargets[g].texture}}this.doRenderTarget(y.material,y.renderTargets[x])}this.currentTextureIndex=x},this.getCurrentRenderTarget=function(g){return g.renderTargets[this.currentTextureIndex]},this.getAlternateRenderTarget=function(g){return g.renderTargets[this.currentTextureIndex===0?1:0]},this.dispose=function(){p.dispose();const g=this.variables;for(let x=0;x<g.length;x++){const M=g[x];M.initialValueTexture&&M.initialValueTexture.dispose();const R=M.renderTargets;for(let y=0;y<R.length;y++)R[y].dispose();M.material.dispose()}};function m(g){g.defines.resolution="vec2( "+e.toFixed(1)+", "+i.toFixed(1)+" )"}this.addResolutionDefine=m;function h(g,x){x=x||{};const M=new Rn({name:"GPUComputationShader",uniforms:x,vertexShader:_(),fragmentShader:g});return m(M),M}this.createShaderMaterial=h,this.createRenderTarget=function(g,x,M,R,y,S){return g=g||e,x=x||i,M=M||ki,R=R||ki,y=y||fn,S=S||fn,new On(g,x,{wrapS:M,wrapT:R,minFilter:y,magFilter:S,format:jn,type:l,depthBuffer:!1})},this.createTexture=function(){const g=new Float32Array(e*i*4),x=new vu(g,e,i,jn,ii);return x.needsUpdate=!0,x},this.renderTexture=function(g,x){c.passThruTexture.value=g,this.doRenderTarget(f,x),c.passThruTexture.value=null},this.doRenderTarget=function(g,x){const M=s.getRenderTarget(),R=s.xr.enabled,y=s.shadowMap.autoUpdate;s.xr.enabled=!1,s.shadowMap.autoUpdate=!1,p.material=g,s.setRenderTarget(x),p.render(s),p.material=f,s.xr.enabled=R,s.shadowMap.autoUpdate=y,s.setRenderTarget(M)};function _(){return`void main()	{

	gl_Position = vec4( position, 1.0 );

}
`}function v(){return`uniform sampler2D passThruTexture;

void main() {

	vec2 uv = gl_FragCoord.xy / resolution.xy;

	gl_FragColor = texture2D( passThruTexture, uv );

}
`}}}const $2=.5,ew=150,tw=1,nw=.6,iw=1.2,aw=.15,sw=110,rw=.97,ow=`
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}
vec2 curl(vec2 p){
  const float e = .35;
  float a = vnoise(p + vec2(0., e)) - vnoise(p - vec2(0., e));
  float b = vnoise(p + vec2(e, 0.)) - vnoise(p - vec2(e, 0.));
  return vec2(a, -b) / (2. * e);
}`,lw=`
uniform vec2 uMouse, uVel, uOrigin;
uniform float uSpan, uUnits, uRadius, uPresence, uDecay, uInkRadius, uInkDecay;
void main(){
  vec2 uv = gl_FragCoord.xy / resolution.xy, texel = 1. / resolution.xy;
  vec2 suv = uv - texture2D(flow, uv).xy * texel * 2.5;
  vec4 c = texture2D(flow, suv) * .52
    + .12 * (texture2D(flow, suv + vec2(texel.x, 0.)) + texture2D(flow, suv - vec2(texel.x, 0.))
           + texture2D(flow, suv + vec2(0., texel.y)) + texture2D(flow, suv - vec2(0., texel.y)));
  vec2 v = c.xy;
  float p = c.z;
  vec2 d = (uOrigin + uv * uSpan - uMouse) / uUnits;
  float f = exp(-dot(d, d) / (uRadius * uRadius)) * uPresence;
  v += uVel * f * .22;
  p = max(p, f * clamp(length(uVel) * 2.5, 0., 1.));
  v *= uDecay;
  p *= uDecay;
  v = sign(v) * max(abs(v) - 1.2 / 127., 0.);
  p = max(p - 1.2 / 255., 0.);
  float ink = max(max(c.w * uInkDecay - .002, 0.), exp(-dot(d, d) / (uInkRadius * uInkRadius)) * uPresence);
  gl_FragColor = vec4(clamp(v, -1., 1.), p, ink);
}`,cw=`
uniform sampler2D uHome;
uniform vec2 uMouse, uOrigin;
uniform float uSpan, uUnits, uRadius, uPresence, uStrength, uSpread, uTurb, uReturn, uTime, uDt;
${ow}
void main(){
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 hm = texture2D(uHome, uv);
  if (hm.w <= 0.) { gl_FragColor = vec4(0.); return; }
  vec4 st = texture2D(state, uv);
  vec2 off = st.xy, vel = st.zw;
  float sd = hm.z, light = .45 + sd * 1.1;

  vec2 p = hm.xy / uUnits + off;
  vec4 fl = texture2D(flow, clamp((hm.xy + off * uUnits - uOrigin) / uSpan, 0., 1.));
  vec2 toM = p - uMouse / uUnits;
  float r2 = dot(toM, toM);
  float f = exp(-r2 / (uRadius * uRadius)) * uPresence;
  vec2 n = toM * inversesqrt(r2 + 1.);
  float e = clamp(fl.z * 2. + f, 0., 1.);

  vec2 acc = n * f * 1.25 * uStrength * uSpread * light;
  acc += vec2(-n.y, n.x) * f * 1.45 * uStrength * uSpread * (.4 + sd);
  acc += (fl.xy * 42. * uSpread * light - vel) * e * .08;
  vec2 q = p * .0095 + vec2(uTime * .35, -uTime * .2);
  acc += (curl(q) + .5 * curl(q * 2.3 + 7.1)) * e * 1.2 * uSpread * uTurb * light;
  acc -= off * (.006 + .02 * uReturn) * (.65 + sd * .7);

  vel += acc * uDt;
  vel *= pow(mix(.93, .955, e), uDt);
  off += vel * uDt;
  if (dot(off, off) < .0004 && dot(vel, vel) < .0004) { off = vec2(0.); vel = vec2(0.); }
  gl_FragColor = vec4(off, vel);
}`;function uw(r){const{renderer:e,home:i,box:s,texSide:l,uniforms:c}=r;if(!e||!i||!s||!c||!l)return null;const f=new J2(l,l,e);f.setDataType(kn);const p=new Float32Array(l*l*4);for(let y=0,S=i.length/3;y<S;y++)p.set([i[y*3],i[y*3+1],Math.random(),1],y*4);const m=new vu(p,l,l,jn,ii);m.needsUpdate=!0;const h=Math.max(s.max.x-s.min.x,s.max.y-s.min.y)+2*aw,_={uMouse:{value:new st},uVel:{value:new st},uOrigin:{value:new st((s.min.x+s.max.x-h)/2,(s.min.y+s.max.y-h)/2)},uSpan:{value:h},uUnits:{value:1},uRadius:{value:ew},uPresence:{value:0},uDecay:{value:1},uInkRadius:{value:sw},uInkDecay:{value:1},uHome:{value:m},uStrength:{value:$2},uSpread:{value:tw},uTurb:{value:nw},uReturn:{value:iw},uTime:{value:0},uDt:{value:1}},v=f.addVariable("flow",lw,f.createTexture()),g=f.addVariable("state",cw,f.createTexture());if(v.minFilter=v.magFilter=Un,f.setVariableDependencies(v,[v]),f.setVariableDependencies(g,[g,v]),Object.assign(v.material.uniforms,_),Object.assign(g.material.uniforms,_),f.init())return m.dispose(),null;const M=()=>{c.uState.value=f.getCurrentRenderTarget(g).texture,c.uFlow.value=f.getCurrentRenderTarget(v).texture};c.uOrigin.value.copy(_.uOrigin.value),c.uSpan.value=h,M();const R=f.createTexture();return{step(y,S,O,D,w,P,N){_.uMouse.value.set(S,O),_.uVel.value.set(D,w),_.uPresence.value=P,_.uUnits.value=r.localPerPx,_.uDecay.value=Math.pow(.968,y),_.uInkDecay.value=Math.pow(rw,y),_.uDt.value=y,_.uTime.value=N,f.compute(),M()},reset(){for(const y of[v,g])for(const S of y.renderTargets)f.renderTexture(R,S);M()},measure(){const y=I=>{const E=new Uint16Array(l*l*4);return e.readRenderTargetPixels(f.getCurrentRenderTarget(I),0,0,l,l,E),E},S=oE.fromHalfFloat,O=y(g),D=y(v);let w=0,P=0,N=0;for(let I=0;I<O.length;I+=4){const E=Math.hypot(S(O[I]),S(O[I+1]));E>w&&(w=E),E>.5&&P++,N=Math.max(N,S(D[I+3]))}return{maxOffsetPx:Math.round(w*10)/10,moved:P,maxInk:Math.round(N*1e3)/1e3}},dispose(){m.dispose(),R.dispose(),f.dispose()}}}const dh={k:30,c:11},fw={k:26,c:10},zv={k:10,c:6},dw=.035,hw=.05,pw=.07,mw=.04,hh=.41,Hv=.6,gw=-.35,_w=.3,vw=.18,kv={k:110,c:15},xw={k:45,c:9},Vv={k:18,c:8},jc=.1,Gv=.22,Sw=.1,yw=.035,Xv=40,Kc=270,Mw=1500,bw=.25,Ew=1/240,zn=()=>({x:0,v:0,t:0}),Bi=(r,e,i)=>Math.max(e,Math.min(i,r)),ph=(r,e)=>1-Math.pow(1-r,e);function zi(r,{k:e,c:i},s,l){const c=Math.ceil(s/Ew),f=c>0?s/c:0;for(let p=0;p<c;p++)r.v+=(e*(r.t-r.x)-i*r.v)*f,r.x+=r.v*f;return Math.abs(r.t-r.x)<l&&Math.abs(r.v)<l*10?(r.x=r.t,r.v=0,!1):!0}function Tw(r,e){const{camera:i,rig:s,points:l,head:c,box:f,render:p,uniforms:m}=r;if(r.fallback||!i||!s||!l||!f||!m)return null;const h=window.matchMedia("(hover: hover) and (pointer: fine)"),_=window.matchMedia("(prefers-reduced-motion: reduce)"),v=()=>h.matches&&!_.matches,g=zn(),x=zn(),M=zn();let R=!1,y=0,S=0,O=0,D=0,w=0,P=0;const N={x:zn(),y:zn(),scale:zn(),yaw:zn(),pitch:zn(),roll:zn()},I=zn(),E=zn(),F=zn(),G=zn(),X=zn();function Q(){const Z=e.at(window.scrollY,r.heroY);for(const Me of Object.keys(N))N[Me].t=Z.pose[Me];I.t=_.matches?0:Z.scatter,E.t=Z.hero,F.t=Z.dim}function se(){Q();for(const Z of[...Object.values(N),I,E,F])Z.x=Z.t,Z.v=0}const k=zn(),W=zn();k.x=k.t=c.x,W.x=W.t=c.y;let B,H=0,le=0,te=!0,ie=0,U=0,J=Kc,he=0;const be=new st,Re=new st,Oe={left:0,top:0,width:1,height:1},ne=()=>{const{s:Z,tx:Me,ty:Pe}=r.stageBox,Ue=window.innerWidth,De=window.innerHeight;Oe.width=Math.max(1,Ue*Z),Oe.height=Math.max(1,De*Z),Oe.left=(Ue-Oe.width)/2+Me,Oe.top=(De-Oe.height)/2+Pe};ne();const ve=new Dp,Ce=new ln,nt=new ae;function Se(Z,Me){return i.updateMatrixWorld(),ve.origin.setFromMatrixPosition(i.matrixWorld),ve.direction.set((Z-Oe.left)/Oe.width*2-1,-((Me-Oe.top)/Oe.height)*2+1,.5).unproject(i).sub(ve.origin).normalize(),ve}const Ge=new ae,_t=new $i(new ae(0,0,1),-hh);function Je(){const Z=E.x;let Me=g.t/(Z||1),Pe=x.t/(Z||1);Ge.copy(c).add(l.position).add(s.position),Se(y,S).intersectPlane(_t,nt)&&(Me=Bi(Math.atan2(nt.x-Ge.x,hh),-Hv,Hv),Pe=Bi(Math.atan2(Ge.y-nt.y,hh),gw,_w)),g.t=Z*Me,x.t=Z*Pe,M.t=-g.t*vw,G.t=Bi(y/Math.max(1,window.innerWidth)*2-1,-1,1),X.t=Bi(1-S/Math.max(1,window.innerHeight)*2,-1,1)}function rt(){Je(),ze()}const xt=new $i(new ae(0,0,1),0),lt=(Z,Me)=>Se(Z,Me).applyMatrix4(Ce.copy(l.matrixWorld).invert()).intersectPlane(xt,nt);function ot(Z){if(!B)return!1;const Me=Bi(Z*60,.25,3);if(U&&performance.now()-he>Mw&&(U=0),H+=(y-H)*ph(Gv,Me),le+=(S-le)*ph(Gv,Me),ie+=(U-ie)*ph(U>ie?Sw:yw,Me),ie<.001&&!U&&(ie=0),J=ie>0?0:J+Me,J>=Kc)return!1;const Pe=lt(H,le);if(Pe){const Ue=r.localPerPx||1,De=te?0:Bi((Pe.x-be.x)/Ue/Me,-60,60),Ke=te?0:Bi((Pe.y-be.y)/Ue/Me,-60,60);Re.x+=(De-Re.x)*.5,Re.y+=(Ke-Re.y)*.5,be.set(Pe.x,Pe.y),te=!1}return w+=Me/60*(1+ie*1.6),B.step(Me,be.x,be.y,Bi(Re.x/Xv,-1,1),Bi(Re.y/Xv,-1,1),ie,w),!0}function Pt(Z){P+=Z,ne(),Q();let Me=!1;if(_.matches)se();else{for(const Pn of Object.keys(N))Me=zi(N[Pn],dh,Z,1e-4)||Me;const je=zi(I,fw,Z,1e-4),Vt=zi(E,dh,Z,1e-4),Ut=zi(F,dh,Z,1e-4);Me=Me||je||Vt||Ut}R?Je():G.t=X.t=0;const Pe=zi(g,kv,Z,1e-4),Ue=zi(x,kv,Z,1e-4),De=zi(M,xw,Z,1e-4),Ke=Pe||Ue||De,it=zi(G,zv,Z,1e-4),ut=zi(X,zv,Z,1e-4),K=it||ut,Ne=1-E.x;r.place({x:N.x.x+G.x*dw*Ne,y:N.y.x+X.x*hw*Ne,scale:N.scale.x,yaw:N.yaw.x+G.x*pw*Ne,pitch:N.pitch.x-X.x*mw*Ne,roll:N.roll.x},[x.x,g.x,M.x],Ne),m.uScatter.value=I.x,m.uDim.value=F.x,m.uTime.value=P;const xe=R?lt(y,S):null;k.t=xe?Bi(xe.x,f.min.x-jc,f.max.x+jc):c.x,W.t=xe?Bi(xe.y,f.min.y-jc,f.max.y+jc):c.y;const Ie=zi(k,Vv,Z,1e-5),He=zi(W,Vv,Z,1e-5),Ae=Ie||He;m.uCenter.value.set(k.x,W.x);const $e=B?ot(Z):!1;return p(),!!(Me||K||I.x>.001||Ke||Ae||$e)}function Zt(Z){const Me=D?Math.min(Math.max((Z-D)/1e3,0),bw):.016666666666666666;D=Z,O=Pt(Me)?window.requestAnimationFrame(Zt):0,O||(D=0)}const ze=()=>{!O&&!document.hidden&&(O=window.requestAnimationFrame(Zt))},dt=()=>{O&&window.cancelAnimationFrame(O),O=0,D=0};function q(){R=!1,U=0,g.t=x.t=M.t=0,ze()}function Et(){dt(),R=!1,ie=U=0,J=Kc,te=!0;for(const Z of[g,x,M,G,X])Z.x=Z.v=Z.t=0;k.x=k.t=c.x,W.x=W.t=c.y,k.v=W.v=0,m.uCenter.value.set(c.x,c.y),B?.reset(),se(),Pt(0)}const wt=Z=>{!v()||Z.pointerType==="touch"||(y=Z.clientX,S=Z.clientY,he=performance.now(),B===void 0&&(B=uw(r)),ie===0&&(H=y,le=S,te=!0),R=!0,U=1,rt())},z=()=>{R&&rt(),ze()},T=()=>{R&&q()},$=Z=>{R&&!Z.relatedTarget&&q()},ce=()=>{document.hidden?dt():ze()},me=()=>{v()||Et()};window.addEventListener("pointermove",wt,{passive:!0}),window.addEventListener("resize",z,{passive:!0}),window.addEventListener("scroll",ze,{passive:!0}),document.documentElement.addEventListener("pointerleave",T),document.addEventListener("pointerout",$),document.addEventListener("visibilitychange",ce),h.addEventListener("change",me),_.addEventListener("change",me);const we=Z=>Math.round(Z*1e5)/1e5,Le=new ae,ge=Z=>(s.updateMatrixWorld(),Le.set(0,Z,0).applyMatrix4(l.matrixWorld).project(i),[we(Le.x),we(Le.y)]);return se(),Pt(0),{get liquid(){return B},state:()=>({yaw:we(g.x),pitch:we(x.x),roll:we(M.x),targetYaw:we(g.t),targetPitch:we(x.t),targetRoll:we(M.t),presence:we(ie),cursor:[we(be.x),we(be.y)],glow:[we(k.x),we(W.x)],wake:Math.round(Math.hypot(Re.x,Re.y)*100)/100,settle:Math.round(Math.min(J,Kc)),unitsPerPx:Math.round(r.unitsPerPx*1e7)/1e7,headNdc:ge(c.y),bottomNdc:ge(f.min.y),topNdc:ge(f.max.y),raf:O?1:0,pose:Object.fromEntries(Object.entries(N).map(([Z,Me])=>[Z,we(Me.x)])),dust:we(I.x),hero:we(E.x),dim:we(F.x),float:[we(G.x),we(X.x)]}),destroy(){dt(),window.removeEventListener("pointermove",wt),window.removeEventListener("resize",z),window.removeEventListener("scroll",ze),document.documentElement.removeEventListener("pointerleave",T),document.removeEventListener("pointerout",$),document.removeEventListener("visibilitychange",ce),h.removeEventListener("change",me),_.removeEventListener("change",me),B?.dispose()}}}const mh=1.7,Wv=.5,qv=1,Aw=.05,Rw=.03,Yv=.45,qx=.56,ww=28,jv=3.6,Cw=44,Nw=.55,Kv=1.5,Dw=[.06,.5],Lw=[.1,.42],Uw=[.2,.44],Ow=.22,Zv={k:26,c:10},Zc={k:16,c:8},Qv=-4,gh=[7,20],Jv=[1,.7,1.15,.8,1.2,.6,.9],$v=1/qx,Pw=34,Iw=350,Bs=(r,e,i)=>Math.max(e,Math.min(i,r)),Fs=(r,[e,i])=>Bs((r-e)/(i-e),0,1),ex=r=>r<.5?4*r*r*r:1-Math.pow(-2*r+2,3)/2,Fw=r=>1-Math.pow(1-r,4),Bw=r=>r>=1?1:1-Math.pow(2,-10*r),_h=r=>r*r*(3-2*r);function zw(r){const{section:e,stage:i,head:s,header:l,cloud:c}=r;if(!e||!i)return null;const f=window.matchMedia("(prefers-reduced-motion: reduce)"),p=document.documentElement,m=ks.ground.darkRgb,h=ks.ground.lightRgb,_=[...e.querySelectorAll(".ow")].map((Se,Ge)=>({el:Se,at:Number(Se.dataset.at)||0,outAt:0,drift:Number(Se.dataset.drift)||0,sway:Jv[Ge%Jv.length],landed:!1,glassy:!1,css:"",cx:0,cy:0,sx:{x:0,v:0},sy:{x:0,v:0},k:0,c:0}));[..._].sort((Se,Ge)=>Ge.at-Se.at).forEach((Se,Ge,_t)=>{Se.outAt=Ge*(1-Yv)/Math.max(_t.length-1,1)});const v=_.map(Se=>Se.drift),g=Math.min(...v),x=Math.max(...v);for(const Se of _)Se.k=gh[0]+(gh[1]-gh[0])*((Se.drift-g)/Math.max(x-g,1)),Se.c=2*Math.sqrt(Se.k)*.95;const M=e.querySelector(".minibars"),R=e.querySelector(".composer__text"),y=R?.querySelector("[data-typed]")??null,S=y?.textContent??"";let O=0,D=0,w=0,P=0;const N={x:0,v:0,t:0};let I=0,E=0;const F={x:0,v:0},G={x:0,v:0};let X=0,Q=0;const se=mh+Wv+qv,k=()=>{N.t=Bs((window.scrollY-D)/Math.max(1,window.innerHeight),0,se)};function W(){D=e.getBoundingClientRect().top+window.scrollY;for(const Se of _)Se.cx=Se.el.offsetLeft+Se.el.offsetWidth/2-window.innerWidth/2,Se.cy=Se.el.offsetTop+Se.el.offsetHeight/2-window.innerHeight/2,Se.css="";k()}function B(Se){if(f.matches)return N.x=N.t,N.v=0,!1;const Ge=Math.ceil(Se/(1/240)),_t=Ge>0?Se/Ge:0;for(let Je=0;Je<Ge;Je++)N.v+=(Zv.k*(N.t-N.x)-Zv.c*N.v)*_t,N.x+=N.v*_t;return Math.abs(N.t-N.x)<2e-4&&Math.abs(N.v)<.002?(N.x=N.t,N.v=0,!1):!0}let H=!1;function le(){const Se=H?N.t>Rw:N.t>Aw;Se!==H&&(H=Se,p.classList.toggle("is-hero-out",Se))}let te="",ie="",U="";function J(){if(!R||!y)return;const Se=R.dataset.type??"";if(window.clearTimeout(O),f.matches){y.textContent=Se,R.classList.remove("is-empty");return}let Ge=0;const _t=()=>{Ge+=1,y.textContent=Se.slice(0,Ge),R.classList.remove("is-empty"),Ge<Se.length&&(O=window.setTimeout(_t,Pw))};O=window.setTimeout(_t,Iw)}function he(Se){M&&Se.contains(M)&&M.classList.add("is-grown"),R&&Se.contains(R)&&J()}function be(Se){M&&Se.contains(M)&&M.classList.remove("is-grown"),R&&y&&Se.contains(R)&&(window.clearTimeout(O),y.textContent=S,R.classList.add("is-empty"))}R?.classList.add("is-empty");function Re(){le();const Se=Bs(N.x/mh,0,1),Ge=Bs((N.x-mh-Wv)/qv,0,1),_t=ex(Fs(Se,Dw))*(1-ex(Ge)),Je=1-(1-qx)*_t,rt=Se>0&&Ge<1;i.classList.toggle("is-framed",rt);const xt=(X*Qv*_t).toFixed(1),lt=(Q*Qv*_t).toFixed(1),ot=rt?`translate(${xt}px, ${lt}px) scale(${Je.toFixed(4)})|${(ww*_t/Je).toFixed(1)}px`:"|";if(c.stageBox.s=rt?Je:1,c.stageBox.tx=rt?Number(xt):0,c.stageBox.ty=rt?Number(lt):0,ot!==te){te=ot;const[ze,dt]=ot.split("|");i.style.transform=ze,i.style.borderRadius=dt}c.framed=rt;const Pt=Fs(Se,Lw)*(1-Fs(Ge,[.3,.9])),Zt=Pt>0?`rgb(${h.map((ze,dt)=>Math.round(m[dt]+(ze-m[dt])*Pt)).join(", ")})`:"";if(Zt!==ie&&(ie=Zt,p.style.backgroundColor=Zt),l?.classList.toggle("is-light",Pt>.5),s){const ze=Fw(Fs(Se,Uw))*(1-_h(Fs(Ge,[0,.4]))),dt=ze>0?`${ze.toFixed(3)}|translateY(${((1-ze)*24).toFixed(1)}px) scale(${$v.toFixed(4)})`:`0|scale(${$v.toFixed(4)})`;if(dt!==U){U=dt;const[q,Et]=dt.split("|");s.style.opacity=q,s.style.transform=Et,s.style.filter=ze>0&&ze<1?`blur(${((1-ze)*10).toFixed(1)}px)`:""}}for(const ze of _){const dt=Fs(Se,[ze.at,ze.at+Ow]),q=Fs(Ge,[ze.outAt,ze.outAt+Yv]),Et=f.matches?dt>0?1:0:Bw(dt),wt=f.matches?q>0?1:0:Math.pow(q,2.2),z=1+(jv-1)*(1-Et+wt),T=Et*(1-q),$=ze.cx*(z-1)+ze.sx.x*ze.drift*T,ce=ze.cy*(z-1)+ze.sy.x*ze.drift*ze.sway*T,me=(f.matches?dt:_h(Bs(dt/.45,0,1)))*(1-(f.matches?q:_h(Bs((q-.3)/.7,0,1)))),Le=(dt>0&&dt<1||q>0&&q<1)&&!f.matches?Cw*Math.pow((z-1)/(jv-1),Nw):0,ge=f.matches?1:Bs((Kv-z)/(Kv-1),0,1),Z=ge>0;Z!==ze.glassy&&(ze.glassy=Z,ze.el.classList.toggle("has-glass",Z));const Me=`${me.toFixed(3)}|translate(${$.toFixed(1)}px, ${ce.toFixed(1)}px) scale(${z.toFixed(4)})|${Le>.05?`blur(${Le.toFixed(1)}px)`:""}|${ge.toFixed(3)}`;if(Me!==ze.css){ze.css=Me;const[Pe,Ue,De,Ke]=Me.split("|");ze.el.style.opacity=Pe,ze.el.style.transform=Ue,ze.el.style.filter=De,ze.el.style.setProperty("--glass",Ke),ze.el.style.setProperty("--solid",(1-Number(Ke)).toFixed(3))}dt===1&&!ze.landed?(ze.landed=!0,he(ze.el)):dt<1&&ze.landed&&(ze.landed=!1,be(ze.el))}}function Oe(Se){const Ge=P?Math.min(Math.max((Se-P)/1e3,0),.25):.016666666666666666;P=Se,k();const _t=B(Ge);let Je=!1;const rt=Math.ceil(Ge/(1/240)),xt=rt>0?Ge/rt:0,lt=(ot,Pt,Zt,ze)=>{for(let dt=0;dt<rt;dt++)ot.v+=(Zt*(Pt-ot.x)-ze*ot.v)*xt,ot.x+=ot.v*xt;Math.abs(Pt-ot.x)<.001&&Math.abs(ot.v)<.01?(ot.x=Pt,ot.v=0):Je=!0};lt(F,I,Zc.k,Zc.c),lt(G,E,Zc.k,Zc.c);for(const ot of _)lt(ot.sx,I,ot.k,ot.c),lt(ot.sy,E,ot.k,ot.c);X=F.x,Q=G.x,Re(),w=_t||Je?window.requestAnimationFrame(Oe):0,w||(P=0)}const ne=()=>{!w&&!document.hidden&&(w=window.requestAnimationFrame(Oe))},ve=()=>{W(),ne()},Ce=Se=>{N.x<=0||f.matches||Se.pointerType==="touch"||(I=Se.clientX/Math.max(1,window.innerWidth)*2-1,E=Se.clientY/Math.max(1,window.innerHeight)*2-1,ne())};window.addEventListener("scroll",ne,{passive:!0}),window.addEventListener("resize",ve,{passive:!0}),window.addEventListener("pointermove",Ce,{passive:!0});const nt=new ResizeObserver(W);return nt.observe(document.body),W(),N.x=N.t,Re(),{get p(){return N.x},destroy(){w&&window.cancelAnimationFrame(w),window.clearTimeout(O),nt.disconnect(),window.removeEventListener("scroll",ne),window.removeEventListener("resize",ve),window.removeEventListener("pointermove",Ce),p.style.backgroundColor="",p.classList.remove("is-hero-out"),l?.classList.remove("is-light"),i.classList.remove("is-framed"),i.style.transform="",i.style.borderRadius=""}}}function Hw(r){if(!r)return null;const e=r.querySelector("[data-clock]"),i=r.querySelector("[data-hm]"),s=r.querySelector("[data-s]");if(!e||!i||!s)return null;const l=new Intl.DateTimeFormat(Be.locale.clockLocale,{hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});let c=0;function f(){const m=new Date,[h,_,v]=l.format(m).split(":"),g=`${h}:${_}`;i.textContent!==g&&(i.textContent=g),s.textContent=`:${v}`,e.dateTime=m.toISOString(),window.clearTimeout(c),c=window.setTimeout(f,1e3-m.getMilliseconds()+5)}const p=()=>{document.hidden||f()};return document.addEventListener("visibilitychange",p),f(),{tick:f,destroy(){window.clearTimeout(c),document.removeEventListener("visibilitychange",p)}}}const kw={"rv--word":45,"rv--chip":60},Vw=1400,tx=[{sel:".screen__eyebrow",kind:"rv"},{sel:".screen__title .w",kind:"rv--word"},{sel:".screen__text",kind:"rv"},{sel:".chips > li",kind:"rv--chip"},{sel:".panel__head",kind:"rv"},{sel:".panel__text",kind:"rv"},{sel:".stat",kind:"rv"},{sel:".bars",kind:"rv"},{sel:".ticks",kind:"rv"},{sel:".track",kind:"rv"},{sel:".legend",kind:"rv"},{sel:".panel__note",kind:"rv"}];function Gw(r){if(r.dataset.wordsSplit==="true")return;r.dataset.wordsSplit="true",r.setAttribute("aria-label",(r.textContent??"").replace(/\s+/g," ").trim());const e=i=>{for(const s of[...i.childNodes]){if(s.nodeType===Node.ELEMENT_NODE){e(s);continue}if(s.nodeType!==Node.TEXT_NODE||!s.textContent?.trim())continue;const l=document.createDocumentFragment();for(const c of s.textContent.split(/(\s+)/)){if(!c)continue;if(/^\s+$/.test(c)){l.append(" ");continue}const f=document.createElement("span");f.className="w",f.setAttribute("aria-hidden","true"),f.textContent=c,l.append(f)}s.replaceWith(l)}};e(r)}function Xw(r){let e=0;r.classList.contains("panel")&&(r.classList.add("rv","rv--panel"),r.style.setProperty("--d","0"),e=160);const i=tx.map(c=>c.sel).join(","),s=[...r.querySelectorAll(i)];let l=null;for(const c of s){const f=tx.find(m=>c.matches(m.sel));if(!f)continue;const{kind:p}=f;l==="rv--word"&&p!=="rv--word"&&(e+=60),c.classList.add("rv"),p!=="rv"&&c.classList.add(p),c.style.setProperty("--d",String(e)),e+=kw[p]??90,l=p}}function vh(r,e){if(r.dataset.format==="hm"){const i=Math.round(e),s=Be.agents.timeSavedPanel.hmUnits;return`${Math.floor(i/60)} ${s.hours} ${i%60} ${s.minutes}`}return Math.round(e).toLocaleString(Be.locale.numberLocale)}function Ww(r,e){const i=Number(r.dataset.count);if(Number.isNaN(i))return;if(r._kinCountRaf&&window.cancelAnimationFrame(r._kinCountRaf),e){r.textContent=vh(r,i);return}const s=performance.now(),l=250,c=f=>{const p=Math.min(Math.max((f-s-l)/Vw,0),1);r.textContent=vh(r,i*(p===1?1:1-Math.pow(2,-10*p))),p<1&&(r._kinCountRaf=window.requestAnimationFrame(c))};r.textContent=vh(r,0),r._kinCountRaf=window.requestAnimationFrame(c)}function qw(r=document){const e=window.matchMedia("(prefers-reduced-motion: reduce)");r.querySelectorAll(".screen__title").forEach(Gw);const i=[...r.querySelectorAll("[data-reveal]")];i.forEach(Xw);const s=g=>{g.classList.contains("is-in")||(g.classList.add("is-in"),g.querySelectorAll("[data-count]").forEach(x=>Ww(x,e.matches)))},l=new IntersectionObserver(g=>{for(const x of g){const M=x.target;x.isIntersecting?s(M):M.classList.contains("is-in")&&x.rootBounds&&(M.dataset.dir=x.boundingClientRect.top<x.rootBounds.top+x.rootBounds.height/2?"up":"down",M.classList.remove("is-in"))}},{rootMargin:"0px 0px -4% 0px",threshold:.01});i.forEach(g=>l.observe(g));const c=()=>{const g=window.innerHeight;for(const x of i){const M=x.getBoundingClientRect();M.top<g*.96&&M.bottom>g*.02&&s(x)}};c();const f=[...r.querySelectorAll("[data-depth]")].map(g=>({el:g,k:Number(g.dataset.depth)||0,mid:0}));let p=0;function m(){if(p=0,c(),e.matches){for(const x of f)x.el.style.translate="";return}const g=window.scrollY+window.innerHeight/2;for(const x of f){const M=x.mid-g;Math.abs(M)>window.innerHeight*1.5||(x.el.style.translate=`0 ${(-M*x.k).toFixed(1)}px`)}}function h(){for(const g of f){g.el.style.translate="";const x=g.el.getBoundingClientRect();g.mid=x.top+window.scrollY+x.height/2}m()}const _=()=>{p||(p=window.requestAnimationFrame(m))};let v=null;return f.length>0&&(window.addEventListener("scroll",_,{passive:!0}),v=new ResizeObserver(h),v.observe(document.body),h()),{revealVisible:c,destroy(){l.disconnect(),v?.disconnect(),window.removeEventListener("scroll",_),p&&window.cancelAnimationFrame(p),i.forEach(g=>{g.querySelectorAll("[data-count]").forEach(x=>{x._kinCountRaf&&window.cancelAnimationFrame(x._kinCountRaf)})})}}}const du={x:-.66,y:.64,scale:3.3,yaw:.48,pitch:.03,roll:-.28},Yw={...du,x:.66,yaw:-.48,roll:.28},jw=Object.keys(du),Kw=.08,Zw=[.12,.8],Qw=[2.2,3.2],Jw=[-1,-.2],xh=[-.6,.1],$w=.42,e3=-1,t3=new Set(["x","yaw","roll"]),Yx=(r,e,i)=>Math.max(e,Math.min(i,r)),Qc=(r,e,i)=>{const s=Yx((i-r)/(e-r),0,1);return s*s*(3-2*s)};function n3(r){let e=0,i=0,s=0,l=1;const c=m=>m.getBoundingClientRect().top+window.scrollY;function f(){l=window.innerHeight||1,e=c(r.os),i=c(r.memory),s=c(r.agents)}const p=new ResizeObserver(f);return p.observe(document.body),window.addEventListener("resize",f,{passive:!0}),f(),{at(m,h){const _=(D,[w,P])=>Qc(D+w*l,D+P*l,m),v=_(e,Zw),g=_(e,Qw),x=_(i,Jw),M=Yx((m-(s+xh[0]*l))/((xh[1]-xh[0])*l),0,1),R=Qc(.3,.7,M),y=Qc(0,.4,M)*(1-Qc(.6,1,M)),S={x:0,y:h-Kw*v*(1-g),scale:1,yaw:0,pitch:0,roll:0},O={x:0,y:0,scale:1,yaw:0,pitch:0,roll:0};for(const D of jw){const w=du[D]+(Yw[D]-du[D])*R,P=S[D]+(w-S[D])*x;O[D]=t3.has(D)?P*e3:P}return O.scale*=1-$w*y,{pose:O,scatter:y,hero:1-v,dim:x}},destroy(){p.disconnect(),window.removeEventListener("resize",f)}}}const i3=.6,Jc=r=>r*Math.PI/180;function a3(r,e,i){const s=Math.max(0,Math.min(e,i/r-1)),l=Math.min((1+s)*r,i),c=90*(1-s),f=Math.sin(Jc(c/2))*r*Math.SQRT2,p=(90-c)/2,m=r*Math.tan(Jc(p/2))*Math.cos(Jc(45*s)),h=m*Math.tan(Jc(45*s)),_=(l-f-m-h)/3;return{a:2*_,b:_,c:m,d:h,p:l,arc:f}}function s3(r,e,i,s=i3){const l=Math.min(r,e)/2,c=Math.min(i,l);if(!(c>0)||!(r>0)||!(e>0))return`M0 0H${r}V${e}H0Z`;const{a:f,b:p,c:m,d:h,p:_,arc:v}=a3(c,s,l),g=y=>+y.toFixed(3),x=f+p,M=f+p+m,R=p+m;return[`M${g(r-_)} 0`,`c${g(f)} 0 ${g(x)} 0 ${g(M)} ${g(h)}`,`a${g(c)} ${g(c)} 0 0 1 ${g(v)} ${g(v)}`,`c${g(h)} ${g(m)} ${g(h)} ${g(R)} ${g(h)} ${g(M)}`,`L${g(r)} ${g(e-_)}`,`c0 ${g(f)} 0 ${g(x)} ${g(-h)} ${g(M)}`,`a${g(c)} ${g(c)} 0 0 1 ${g(-v)} ${g(v)}`,`c${g(-m)} ${g(h)} ${g(-R)} ${g(h)} ${g(-M)} ${g(h)}`,`L${g(_)} ${g(e)}`,`c${g(-f)} 0 ${g(-x)} 0 ${g(-M)} ${g(-h)}`,`a${g(c)} ${g(c)} 0 0 1 ${g(-v)} ${g(-v)}`,`c${g(-h)} ${g(-m)} ${g(-h)} ${g(-R)} ${g(-h)} ${g(-M)}`,`L0 ${g(_)}`,`c0 ${g(-f)} 0 ${g(-x)} ${g(h)} ${g(-M)}`,`a${g(c)} ${g(c)} 0 0 1 ${g(v)} ${g(-v)}`,`c${g(m)} ${g(-h)} ${g(R)} ${g(-h)} ${g(M)} ${g(-h)}`,"Z"].join(" ")}function nx(r){const e=r.offsetWidth,i=r.offsetHeight;if(!e||!i)return;const s=parseFloat(window.getComputedStyle(r).borderTopLeftRadius)||0;r.style.clipPath=`path("${s3(e,i,s)}")`}function r3(r=document){const e=new Set,i=new ResizeObserver(l=>{for(const c of l)nx(c.target)}),s=()=>{r.querySelectorAll("[data-sq]").forEach(l=>{nx(l),e.has(l)||(e.add(l),i.observe(l))})};return s(),{refresh:s,destroy(){i.disconnect(),e.clear()}}}const o3=16,ix=[.75,1.5,3,6,12,24];function l3(r){const e=document.createElement("div");e.setAttribute("aria-hidden","true"),e.dataset.kinVeil="true",Object.assign(e.style,{position:"fixed",left:"0",right:"0",bottom:"0",height:`${o3}vh`,pointerEvents:"none",zIndex:"2"});const i=ix.length;return ix.forEach((s,l)=>{const c=h=>`${Math.min(100,h/i*100).toFixed(2)}%`,f=l+3>i?"#000":"transparent",p=`linear-gradient(to bottom, transparent ${c(l)}, #000 ${c(l+1)}, #000 ${c(l+2)}, ${f} ${c(l+3)})`,m=document.createElement("div");Object.assign(m.style,{position:"absolute",inset:"0",backdropFilter:`blur(${s}px)`,webkitBackdropFilter:`blur(${s}px)`,maskImage:p,webkitMaskImage:p}),e.append(m)}),r.append(e),{el:e,destroy(){e.remove()}}}const Sh={"#access":"access","#signin":"signin","#status":"status","#raven-preview":"raven"};function fs(){const[r,e]=et.useState(null),[i,s]=et.useState(Be.raven.url),[l,c]=et.useState(Be.modals.raven.title),[f,p]=et.useState(!1),[m,h]=et.useState(!1),[_,v]=et.useState(0),[g,x]=et.useState(!1),[M,R]=et.useState(0),y=et.useRef(null),S=et.useCallback(N=>{const I=window.matchMedia("(prefers-reduced-motion: reduce)").matches,E=I?"auto":"smooth";if(N==="#top"||N===""){window.scrollTo({top:0,behavior:E}),window.location.hash!=="#top"&&window.history.replaceState(null,"","#top");return}const F=N.replace(/^#/,""),G=document.getElementById(F);if(!G)return;let X;if(F==="os")X=G.getBoundingClientRect().top+window.scrollY+window.innerHeight*1.75;else{const se=G.querySelector(".screen__col")??G;X=Math.max(0,se.getBoundingClientRect().top+window.scrollY-88)}window.scrollTo({top:X,behavior:E}),window.location.hash!==N&&window.history.replaceState(null,"",N),window.setTimeout(()=>{y.current?.revealVisible()},I?30:450)},[]),O=et.useCallback(N=>{N==="raven"&&v(E=>E+1),e(N);const I=N==="raven"?"#raven-preview":`#${N}`;window.location.hash!==I&&window.history.replaceState(null,"",I)},[]),D=et.useCallback((N,I)=>{s(N),c(I??Be.modals.raven.title),O("raven")},[O]),w=et.useCallback((N,I)=>{s(N),c(I)},[]),P=et.useCallback(()=>{e(null),window.location.hash in Sh&&window.history.replaceState(null,"",window.location.pathname+window.location.search)},[]);return et.useEffect(()=>{document.documentElement.lang=Be.locale.lang,document.documentElement.dir=Be.locale.dir,document.title=Be.meta.title;const N=document.querySelector("[data-header]"),I=document.querySelector("[data-stage]"),E=document.querySelector("[data-frame-head]"),F=document.querySelector('[data-screen="os"]'),G=document.querySelector('[data-screen="memory"]'),X=document.querySelector('[data-screen="agents"]'),Q=document.querySelector(".hero__title");if(!I||!F||!G||!X)return;const se=new URLSearchParams(window.location.search).get("at");if(se!==null){window.history.scrollRestoration="manual";const Re=Number(se);Number.isNaN(Re)||window.scrollTo(0,Re*Math.max(0,document.documentElement.scrollHeight-window.innerHeight))}const k=Hw(N),W=r3(document),B=qw(document);y.current=B;const H=Q2(I,ks.cloud,()=>{x(!0)}),le=l3(document.body),te=n3({os:F,memory:G,agents:X}),ie=zw({section:F,stage:I,head:E,header:N,cloud:H});let U=null,J=!0;H.ready.then(Re=>{if(J){if(Re.fallback){x(!0);return}R(Re.pointCount),U=Tw(Re,te),U&&(Re.state=U.state,Object.defineProperty(Re,"liquid",{configurable:!0,get:()=>U?.liquid}))}});let he=null;if(Q){let Re=0,Oe=0,ne="";const ve=()=>{Re=Q.offsetTop-Q.offsetHeight/2,Oe=Q.offsetLeft,ne=""};he=new ResizeObserver(ve),he.observe(document.body),ve(),H.onPlace=()=>{if(document.documentElement.classList.contains("is-hero-out"))return;const Ce=H.headNdc,{w:nt,h:Se}=H.headPx,Ge=(Ce.x+1)/2*window.innerWidth-Oe,_t=(1-Ce.y)/2*window.innerHeight-Re,Je=[Ge,_t,nt*.5/.64,Se*.5*1.08/.64].map(Math.round).join("|");if(Je===ne)return;ne=Je;const[rt,xt,lt,ot]=Je.split("|");Q.style.setProperty("--hx",`${rt}px`),Q.style.setProperty("--hy",`${xt}px`),Q.style.setProperty("--hrx",`${lt}px`),Q.style.setProperty("--hry",`${ot}px`)}}window.__site={cloud:H,header:k},se!==null&&B.revealVisible();const be=()=>{const Re=window.location.hash;Re in Sh?e(Sh[Re]):(Re==="#memory"||Re==="#agents"||Re==="#os"||Re==="#raven")&&S(Re)};return be(),window.addEventListener("hashchange",be),()=>{J=!1,window.removeEventListener("hashchange",be),he?.disconnect(),U?.destroy(),ie?.destroy(),te.destroy(),le.destroy(),B.destroy(),y.current=null,W.destroy(),k?.destroy(),H.dispose(),delete window.__site}},[S]),A.jsxs(A.Fragment,{children:[A.jsx(BM,{"data-loc":"client/src/pages/Home.tsx:279",onNavigateSection:S,onOpenModal:O,onToggleAudio:()=>p(N=>!N),audioPlaying:m}),A.jsxs("main",{"data-loc":"client/src/pages/Home.tsx:286",id:"top",children:[A.jsx(IM,{"data-loc":"client/src/pages/Home.tsx:287"}),A.jsx(kM,{"data-loc":"client/src/pages/Home.tsx:288"}),A.jsx(HM,{"data-loc":"client/src/pages/Home.tsx:289",onOpenPortal:D}),A.jsx(PM,{"data-loc":"client/src/pages/Home.tsx:290",onOpenPortal:D}),A.jsx(GM,{"data-loc":"client/src/pages/Home.tsx:291",onOpenPortal:D})]}),A.jsx(zM,{"data-loc":"client/src/pages/Home.tsx:294"}),A.jsx(VM,{"data-loc":"client/src/pages/Home.tsx:296",expanded:f,onToggleExpanded:()=>p(N=>!N),forcePauseSignal:_,onPlayingChange:h}),A.jsx(FM,{"data-loc":"client/src/pages/Home.tsx:303",activeModal:r,onClose:P,onNavigateSection:S,ravenPortalUrl:i,ravenPortalTitle:l,onSelectRavenPortal:w,webglFallback:g,pointCount:M})]})}const ax="/404";function sx(){const[,r]=NM(),e=Be.notFound;return et.useEffect(()=>{const i=document.createElement("meta");return i.name="robots",i.content="noindex",document.head.appendChild(i),window.location.pathname.replace(/\/$/,"")!==ax&&window.location.replace(ax),()=>i.remove()},[]),A.jsx("main",{"data-loc":"client/src/pages/NotFound.tsx:26",className:"kin-notfound",children:A.jsxs("section",{"data-loc":"client/src/pages/NotFound.tsx:27",className:"kin-notfound__card","aria-labelledby":"notfound-title",children:[A.jsx("p",{"data-loc":"client/src/pages/NotFound.tsx:28",className:"kin-notfound__code","aria-hidden":"true",children:e.code}),A.jsx("h1",{"data-loc":"client/src/pages/NotFound.tsx:31",className:"kin-modal__title",id:"notfound-title",children:e.title}),A.jsx("p",{"data-loc":"client/src/pages/NotFound.tsx:34",className:"kin-modal__sub",children:e.body}),A.jsx("button",{"data-loc":"client/src/pages/NotFound.tsx:35",type:"button",className:"kin-btn kin-btn--primary",onClick:()=>r("/"),children:e.cta})]})})}function c3(){return A.jsxs(UM,{"data-loc":"client/src/App.tsx:7",children:[A.jsx(Zi,{"data-loc":"client/src/App.tsx:8",path:"/",component:fs}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:9",path:"/index.html",component:fs}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:10",path:"/raven/kin",component:fs}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:11",path:"/raven/kin/",component:fs}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:12",path:"/raven/kin/index.html",component:fs}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:13",path:"/abdulrhman/raven/kin",component:fs}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:14",path:"/abdulrhman/raven/kin/",component:fs}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:15",path:"/abdulrhman/raven/kin/index.html",component:fs}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:16",path:"/404",component:sx}),A.jsx(Zi,{"data-loc":"client/src/App.tsx:17",component:sx})]})}cM.createRoot(document.getElementById("root")).render(A.jsx(et.StrictMode,{"data-loc":"client/src/main.tsx:21",children:A.jsx(c3,{"data-loc":"client/src/main.tsx:22"})}));
