/** The question the data couldn't answer, and how everything else was counted. */
export function ApplicantsCase() {
  return <section className="paper" data-tone="white" aria-labelledby="paper">
    <h2 id="paper">338 women and 125 men applied. Why?</h2>
    <p className="paper-lead">The data can’t say. It only shows who filled in the form, not who saw it.</p>
    <div className="paper-text">
      <p>Maybe the post was shared in groups with more women. Maybe the teams on offer mattered. Maybe it’s who was looking for work that month. All of these sound right, and nothing in the spreadsheet tells them apart.</p>
      <p>Leaving that question open felt more honest than guessing. To answer it, I’d need to know how many people saw the post and where they saw it. That’s one extra question on the next form.</p>
      <h3>From form to chart</h3>
      <p>People type the way people type. I removed duplicates, dealt with the blanks, and made answers match that mean the same. Only then did I count: by gender, team, skill, 26 provinces and 215 universities, in R with dplyr.</p>
      <p>Each question got one chart in ggplot2, with a note on what it says and what it doesn’t. The pawns came later, for this page. There are 463 of them, and every one is a person who pressed “send”.</p>
    </div>
  </section>;
}
