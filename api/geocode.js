export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { lat, lon } = req.query;
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
            { headers: { 'User-Agent': 'SpaceBaseDashboard/1.0' } }
        );
        const data = await response.json();
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to reverse geocode' });
    }
}