module.exports = async function handler(req, res) {
  const date = req.query.date || new Date().toISOString().split("T")[0];
  const KEY = "011f89237237541dee6b1c419c908e1b";

  try {
    const response = await fetch("https://api-sports.io" + date, {
      method: "GET",
      headers: {
        "x-apisports-key": KEY
      }
    });
    
    const text = await response.text();
    try {
      const data = JSON.parse(text);
      return res.status(200).json(data);
    } catch (parseErr) {
      return res.status(200).json({ errors: { api_raw: text.slice(0, 150) } });
    }
  } catch (error) {
    return res.status(200).json({ errors: { conexao: error.message } });
  }
};
