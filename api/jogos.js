export default async function handler(req, res) {
  const { date } = req.query;
  const KEY = "011f89237237541dee6b1c419c908e1b";

  try {
    const response = await fetch(`https://api-sports.io{date}`, {
      headers: {
        "x-apisports-key": KEY
      }
    });
    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ errors: { server: error.message } });
  }
}
