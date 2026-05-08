export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const r = await fetch('https://api.open-notify.org/astros.json');
  const data = await r.json();
  res.status(200).json(data);
}