// Only an approved, same-origin HTTPS deployment can enable delivery.
// Supply court codes and names from the receiving service. No secrets here.
const delivery = Object.freeze({enabled:false, courts:[], notice:""});
async function transmit(pdf,court,key){
  const body = new FormData();
  body.append("application",pdf,"private-information.pdf");
  body.append("court",court);
  const r=await fetch("/api/private-information",{
    method:"POST",body,credentials:"same-origin",redirect:"error",cache:"no-store",
    headers:{"Idempotency-Key":key,"X-Requested-With":"PrivateInformationGuide"},
    signal:AbortSignal.timeout(30000)
  });
  if (!r.ok) throw Error();
  const data=await r.json();
  if(data.status!=="received" || typeof data.receipt!=="string" || !/^[A-Za-z0-9._-]{1,100}$/.test(data.receipt)) throw Error();
  return data.receipt;
}
