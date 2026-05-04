const { getReplicaHosts } = require("./replica");

function getReplicaWriteConcern() {
  return {
    w: getReplicaHosts().length,
    wtimeoutMS: 5000
  };
}

module.exports = {
  getReplicaWriteConcern
};
