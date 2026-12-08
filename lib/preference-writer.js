// Serializes preference writes; avoids rewriting the state just read from the server.
export function createPreferenceWriter(initial,send,onError=()=>{}){
 let confirmed=initial,desired=initial,flight=null,active=true;
 function drain(){
  if(!active||flight||desired===confirmed)return flight||Promise.resolve();
  const value=desired;
  flight=Promise.resolve().then(()=>send(value)).then(()=>{confirmed=value;return true},()=>{if(active)onError();return false}).then(ok=>{
   flight=null;
   // If a newer desired value arrived while the request ran, send it next.
   // On failure with no newer value, wait for the next user change instead of retrying endlessly.
   if(active&&(ok||desired!==value))return drain()
  });
  return flight
 }
 return {offer(value){if(!active)return Promise.resolve();desired=value;return drain()},stop(){active=false}}
}
