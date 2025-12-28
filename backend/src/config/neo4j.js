import neo4j from "neo4j-driver";

const NEO4J_URI = process.env.NEO4J_URI || "neo4j+s://4a6d5afe.databases.neo4j.io";
const NEO4J_USER = process.env.NEO4J_USER || "neo4j";
const NEO4J_PASSWORD = process.env.NEO4J_PASSWORD || "sE714_oFMY9cr6xfpxV9qKymOPmFGDsmI7umfT0bvn0";

const driver = neo4j.driver(
  NEO4J_URI,
  neo4j.auth.basic(NEO4J_USER, NEO4J_PASSWORD)
);

export function getDriver() {
  return driver;
}

export async function getSession(mode = "READ") {
  const accessMode =
    mode === "WRITE"
      ? neo4j.session.WRITE
      : neo4j.session.READ;

  return driver.session({ defaultAccessMode: accessMode });
}

process.on("exit", async () => {
  await driver.close();
});







