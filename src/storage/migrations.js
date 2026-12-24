/* Schema migrations for SkillTrack's saved data.
   A migration is a function that upgrades data from schema version N to N + 1.
   Version 1 has no migrations yet, but the mechanism is ready for future versions.
   A migration that throws is treated by the adapter as corrupted data. */

export const migrations = {
  // Example for a future release:
  // 1: (data) => ({ ...data, newCollection: [] }), // upgrades version 1 to version 2
};

/**
 * Upgrade data from fromVersion to toVersion, one version at a time.
 * The migration map can be replaced in tests to prove migration runs before validation.
 */
export function migrateData(data, fromVersion, toVersion, migrationMap = migrations) {
  let current = data;

  for (let version = fromVersion; version < toVersion; version += 1) {
    const migrate = migrationMap[version];
    if (typeof migrate !== 'function') {
      throw new Error(`No migration from schema version ${version} to ${version + 1}.`);
    }
    current = migrate(current);
  }

  return current;
}
