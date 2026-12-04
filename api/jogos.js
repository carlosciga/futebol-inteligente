module.exports = async function handler(req, res) {
  const dateParam = req.query.date || new Date().toISOString().split("T")[0];
  const dateESPN = dateParam.replace(/-/g, "");
  
  const ligas = [
    { code: "por.1", pais: "Portugal", nome: "Liga Portugal" },
    { code: "eng.1", pais: "Inglaterra", nome: "Premier League" },
    { code: "esp.1", pais: "Espanha", nome: "La Liga" },
    { code: "ita.1", pais: "Itália", nome: "Serie A" },
    { code: "ger.1", pais: "Alemanha", nome: "Bundesliga" },
    { code: "fra.1", pais: "França", nome: "Ligue 1" },
    { code: "uefa.champions", pais: "Europa", nome: "Champions League" },
    { code: "uefa.europa", pais: "Europa", nome: "Liga Europa" },
    { code: "bra.1", pais: "Brasil", nome: "Brasileirão" }
  ];

  try {
    const promessas = ligas.map(async (liga) => {
      const url = `https://espn.com{liga.code}/scoreboard?dates=${dateESPN}`;

      const r = await fetch(url);
      if (!r.ok) return [];
      const data = await r.json();
      const events = data.events || [];
      
      return events.map((ev) => {
        const comp = ev.competitions[0];
        const home = comp.competitors.find((c) => c.homeAway === "home");
        const away = comp.competitors.find((c) => c.homeAway === "away");
        const state = ev.status.type.state;
        
        let shortStatus = "NS";
        if (state === "in") shortStatus = "1H";
        if (state === "post") shortStatus = "FT";

        return {
          fixture: {
            id: parseInt(ev.id, 10) || Math.floor(Math.random() * 100000),
            date: ev.date,
            status: { short: shortStatus }
          },
          league: {
            country: liga.pais,
            name: liga.nome
          },
          teams: {
            home: { name: home ? home.team.shortDisplayName : "Casa" },
            away: { name: away ? away.team.shortDisplayName : "Fora" }
          },
          goals: {
            home: home && home.score ? parseInt(home.score, 10) : 0,
            away: away && away.score ? parseInt(away.score, 10) : 0
          }
        };
      });
    });

    const resultados = await Promise.all(promessas);
    const todosJogos = resultados.flat();

    return res.status(200).json({ response: todosJogos });
  } catch (error) {
    return res.status(200).json({ errors: { conexao: error.message } });
  }
};
