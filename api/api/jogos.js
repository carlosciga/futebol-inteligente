module.exports = async function handler(req, res) {
  const dateParam = req.query.date || new Date().toISOString().split('T')[0];

  const ligasMap = {
    PPL: { pais: "Portugal", nome: "Primeira Liga" },
    PL: { pais: "Inglaterra", nome: "Premier League" },
    PD: { pais: "Espanha", nome: "La Liga" },
    SA: { pais: "Italia", nome: "Serie A" },
    BL1: { pais: "Alemanha", nome: "Bundesliga" },
    FL1: { pais: "Franca", nome: "Ligue 1" },
    CL: { pais: "Europa", nome: "Champions League" },
    BSA: { pais: "Brasil", nome: "Brasileirao" }
  };

  try {
    const url = "https://football-data.org" + dateParam + "&dateTo=" + dateParam;

    const r = await fetch(url, {
      headers: {
        "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY || ""
      }
    });

    if (!r.ok) {
      const erroTexto = await r.text();
      return res.status(200).json({ response: [], errors: { api: "Erro " + r.status + ": " + erroTexto } });
    }

    const data = await r.json();
    const matches = data.matches || [];

    const todosJogos = matches.map((m) => {
      const compCode = m.competition?.code || "";
      const ligaInfo = ligasMap[compCode] || {
        pais: m.area?.name || "Internacional",
        nome: m.competition?.name || "Liga"
      };

      let shortStatus = "NS";
      if (m.status === "IN_PLAY" || m.status === "PAUSED") shortStatus = "LIVE";
      if (m.status === "FINISHED") shortStatus = "FT";

      return {
        fixture: {
          id: m.id,
          date: m.utcDate,
          status: { short: shortStatus }
        },
        league: {
          country: ligaInfo.pais,
          name: ligaInfo.nome
        },
        teams: {
          home: { name: m.homeTeam?.shortName || m.homeTeam?.name || "Casa" },
          away: { name: m.awayTeam?.shortName || m.awayTeam?.name || "Fora" }
        },
        goals: {
          home: m.score?.fullTime?.home ?? null,
          away: m.score?.fullTime?.away ?? null
        }
      };
    });

    return res.status(200).json({ response: todosJogos });
  } catch (error) {
    return res.status(200).json({ response: [], errors: { conexao: error.message } });
  }
};
