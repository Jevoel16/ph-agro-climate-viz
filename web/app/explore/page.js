import Explorer from "../../components/Explorer.js";
import NextPage from "../../components/NextPage.js";

export const metadata = { title: "Explore" };

export default function ExplorePage() {
  return (
    <>
      <div className="page-intro">
        <h1>Explore a province</h1>
        <p className="lede">
          Pick a province and a crop. The charts below follow that choice, from its ten-year trend down to an average
          month, and end with how every variable relates across all provinces.
        </p>
      </div>
      <Explorer />
      <NextPage from="/explore" />
    </>
  );
}
