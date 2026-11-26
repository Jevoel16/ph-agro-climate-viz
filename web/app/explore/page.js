import Explorer from "../../components/Explorer.js";

export const metadata = { title: "Explore" };

export default function ExplorePage() {
  return (
    <>
      <div className="page-intro">
        <h1>Explore a province</h1>
        <p className="lede">Pick a province and crop. Gold bands mark the El Niño years 2015–16, 2019 and 2023–24.</p>
      </div>
      <Explorer />
    </>
  );
}
