import WhatIf from "../../components/WhatIf.js";

export const metadata = { title: "What-if" };

export default function WhatIfPage() {
  return (
    <>
      <div className="page-intro">
        <h1>What if the rain or the heat changed?</h1>
        <p className="lede">
          Shift a province&apos;s ten-year average climate and read the yield the model predicts. Every answer was
          worked out during training, so nothing runs while you drag.
        </p>
      </div>
      <WhatIf />
    </>
  );
}
