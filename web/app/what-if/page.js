import NextPage from "../../components/NextPage.js";
import WhatIf from "../../components/WhatIf.js";

export const metadata = { title: "What-if" };

export default function WhatIfPage() {
  return (
    <>
      <div className="page-intro">
        <h1>What if the rain or the heat changed?</h1>
        <ol className="lede steps">
          <li>Pick a province and a crop.</li>
          <li>Move the rainfall and warming sliders away from that province&apos;s ten-year average.</li>
          <li>Read the predicted yield on the right and how far it moved.</li>
        </ol>
        <p className="meta">Every answer was worked out during training, so nothing runs while you drag.</p>
      </div>
      <WhatIf />
      <NextPage from="/what-if" />
    </>
  );
}
