const NodeEnvironment = require('jest-environment-node').TestEnvironment;

class DstEnvironment extends NodeEnvironment {
  constructor(config, context) {
    process.env.TZ = 'America/New_York';
    super(config, context);
  }

  async teardown() {
    delete process.env.TZ;
    await super.teardown();
  }
}

module.exports = DstEnvironment;
