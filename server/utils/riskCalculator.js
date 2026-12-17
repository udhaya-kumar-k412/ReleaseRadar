const calculateRisk = (testResults, impactedServices = 0) => {
    const total = testResults.length;

    if (total === 0) {
        return {
            score: 0,
            level: "low",
            reason: "No test results available",
        };
    }

    const failed = testResults.filter(
        (test) => test.status === "failed"
    ).length;

    const pending = testResults.filter(
        (test) => test.status === "pending"
    ).length;

    const failureRate = (failed / total) * 100;

    const score = Math.min(
        100,
        Math.round(failureRate * 0.7 + pending * 5 + impactedServices * 10)
    );

    let level = "low";

    if (score >= 75) {
        level = "critical";
    } else if (score >= 50) {
        level = "high";
    } else if (score >= 25) {
        level = "medium";
    }

    return {
        score,
        level,
        reason: `${failed} failed tests, ${pending} pending tests, ${impactedServices} impacted services`,
    };
};

module.exports = calculateRisk;