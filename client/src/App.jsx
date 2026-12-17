
import { useEffect, useState } from "react";
import "./App.css";
import api from "./services/api";

function App() {
  const [page, setPage] = useState("Dashboard");
  const [currentUser, setCurrentUser] = useState(null);
  const isAdmin = currentUser?.role === "admin";
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("releaseradar-theme") || "dark";
  });
  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState([]);
  const [releases, setReleases] = useState([]);
  const [dependencies, setDependencies] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [serviceName, setServiceName] = useState("");
  const [serviceDescription, setServiceDescription] = useState("");
  const [serviceProject, setServiceProject] = useState("");
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editServiceName, setEditServiceName] = useState("");
  const [editServiceDescription, setEditServiceDescription] = useState("");
  const [editServiceProject, setEditServiceProject] = useState("");

  const [sourceService, setSourceService] = useState("");
  const [dependentService, setDependentService] = useState("");

  const [releaseVersion, setReleaseVersion] = useState("");
  const [releaseDescription, setReleaseDescription] = useState("");
  const [releaseProject, setReleaseProject] = useState("");
  const [releaseEnvironment, setReleaseEnvironment] = useState("staging");
  const [editingReleaseId, setEditingReleaseId] = useState(null);
  const [editReleaseVersion, setEditReleaseVersion] = useState("");
  const [editReleaseDescription, setEditReleaseDescription] = useState("");
  const [editReleaseProject, setEditReleaseProject] = useState("");
  const [editReleaseEnvironment, setEditReleaseEnvironment] = useState("staging");
  const [editReleaseStatus, setEditReleaseStatus] = useState("planned");

  const [testRelease, setTestRelease] = useState("");
  const [testService, setTestService] = useState("");
  const [testName, setTestName] = useState("");
  const [testStatus, setTestStatus] = useState("passed");
  const [testDuration, setTestDuration] = useState("");
  const [testDetails, setTestDetails] = useState("");

  const [riskRelease, setRiskRelease] = useState("");
  const [riskAnalysis, setRiskAnalysis] = useState(null);
  const [analyzingRisk, setAnalyzingRisk] = useState(false);

  const [reportRelease, setReportRelease] = useState("");
  const [reportGenerated, setReportGenerated] = useState(false);

  const loadData = async () => {
    try {
      setError("");

      const [
        projectData,
        serviceData,
        releaseData,
        dependencyData,
        testData,
      ] = await Promise.all([
        api.get("/projects"),
        api.get("/services"),
        api.get("/releases"),
        api.get("/dependencies"),
        api.get("/test-results"),
      ]);

      setProjects(projectData.data || []);
      setServices(serviceData.data || []);
      setReleases(releaseData.data || []);
      setDependencies(dependencyData.data || []);
      setTestResults(testData.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("releaseradar-token");
    localStorage.removeItem("releaseradar-user");
    setCurrentUser(null);
    setProjects([]);
    setServices([]);
    setReleases([]);
    setDependencies([]);
    setTestResults([]);
    setPage("Dashboard");
    setLoading(false);
    setError("");
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      setLoginLoading(true);
      setLoginError("");

      const response = await api.post("/auth/login", {
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (!response.token || !response.user) {
        throw new Error("Login response is missing account information");
      }

      localStorage.setItem("releaseradar-token", response.token);
      localStorage.setItem("releaseradar-user", JSON.stringify(response.user));
      setCurrentUser(response.user);
      setLoginPassword("");
      setLoading(true);
      await loadData();
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem("releaseradar-token");
    const storedUser = localStorage.getItem("releaseradar-user");

    const handleAuthExpired = () => {
      handleLogout();
      setLoginError("Your session has expired. Please sign in again.");
    };

    window.addEventListener("auth-expired", handleAuthExpired);

    if (storedToken && storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
        loadData();
      } catch {
        handleLogout();
      }
    } else {
      setLoading(false);
    }

    setAuthLoading(false);

    return () => {
      window.removeEventListener("auth-expired", handleAuthExpired);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("releaseradar-theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const createProject = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.post("/projects", {
        name: name.trim(),
        description: description.trim(),
      });
      setName("");
      setDescription("");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (project) => {
    setEditingId(project._id);
    setEditName(project.name);
    setEditDescription(project.description || "");
    setError("");
  };

  const updateProject = async (event) => {
    event.preventDefault();

    if (!editName.trim()) {
      setError("Project name is required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.put(`/projects/${editingId}`, {
        name: editName.trim(),
        description: editDescription.trim(),
      });
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    try {
      setError("");
      await api.delete(`/projects/${projectId}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const createService = async (event) => {
    event.preventDefault();

    if (!serviceName.trim() || !serviceProject) {
      setError("Service name and project are required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.post("/services", {
        name: serviceName.trim(),
        description: serviceDescription.trim(),
        project: serviceProject,
      });
      setServiceName("");
      setServiceDescription("");
      setServiceProject("");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditingService = (service) => {
    setEditingServiceId(service._id);
    setEditServiceName(service.name);
    setEditServiceDescription(service.description || "");
    setEditServiceProject(service.project?._id || service.project || "");
    setError("");
  };

  const updateService = async (event) => {
    event.preventDefault();

    if (!editServiceName.trim() || !editServiceProject) {
      setError("Service name and project are required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.put(`/services/${editingServiceId}`, {
        name: editServiceName.trim(),
        description: editServiceDescription.trim(),
        project: editServiceProject,
      });
      setEditingServiceId(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteService = async (serviceId) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;

    try {
      setError("");
      await api.delete(`/services/${serviceId}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const createDependency = async (event) => {
    event.preventDefault();

    if (!sourceService || !dependentService) {
      setError("Select both services");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.post("/dependencies", {
        sourceService,
        dependentService,
      });
      setSourceService("");
      setDependentService("");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteDependency = async (dependencyId) => {
    if (!window.confirm("Are you sure you want to delete this dependency?")) return;

    try {
      setError("");
      await api.delete(`/dependencies/${dependencyId}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const createRelease = async (event) => {
    event.preventDefault();

    if (!releaseVersion.trim() || !releaseProject) {
      setError("Release version and project are required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.post("/releases", {
        version: releaseVersion.trim(),
        description: releaseDescription.trim(),
        project: releaseProject,
        environment: releaseEnvironment,
      });
      setReleaseVersion("");
      setReleaseDescription("");
      setReleaseProject("");
      setReleaseEnvironment("staging");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditingRelease = (release) => {
    setEditingReleaseId(release._id);
    setEditReleaseVersion(release.version);
    setEditReleaseDescription(release.description || "");
    setEditReleaseProject(release.project?._id || release.project || "");
    setEditReleaseEnvironment(release.environment || "staging");
    setEditReleaseStatus(release.status || "planned");
    setError("");
  };

  const updateRelease = async (event) => {
    event.preventDefault();

    if (!editReleaseVersion.trim() || !editReleaseProject) {
      setError("Release version and project are required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.put(`/releases/${editingReleaseId}`, {
        version: editReleaseVersion.trim(),
        description: editReleaseDescription.trim(),
        project: editReleaseProject,
        environment: editReleaseEnvironment,
        status: editReleaseStatus,
      });
      setEditingReleaseId(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteRelease = async (releaseId) => {
    if (!window.confirm("Are you sure you want to delete this release?")) return;

    try {
      setError("");
      await api.delete(`/releases/${releaseId}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const createTestResult = async (event) => {
    event.preventDefault();

    if (!testRelease || !testService || !testName.trim()) {
      setError("Release, service and test name are required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await api.post("/test-results", {
        release: testRelease,
        service: testService,
        testName: testName.trim(),
        status: testStatus,
        duration: Number(testDuration || 0),
        details: testDetails.trim(),
      });
      setTestRelease("");
      setTestService("");
      setTestName("");
      setTestStatus("passed");
      setTestDuration("");
      setTestDetails("");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const analyzeRisk = async (event) => {
    event.preventDefault();

    if (!riskRelease) {
      setError("Please select a release");
      return;
    }

    try {
      setAnalyzingRisk(true);
      setError("");
      setRiskAnalysis(null);
      const result = await api.get(`/risk/${riskRelease}`);
      setRiskAnalysis(result);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzingRisk(false);
    }
  };

  const selectedReport = releases.find(
    (release) => release._id === reportRelease
  );

  const reportTests = testResults.filter(
    (test) => (test.release?._id || test.release) === reportRelease
  );

  const reportPassed = reportTests.filter(
    (test) => test.status === "passed"
  ).length;

  const reportFailed = reportTests.filter(
    (test) => test.status === "failed"
  ).length;

  const reportPending = reportTests.filter(
    (test) => test.status === "pending"
  ).length;

  const reportProjectId = selectedReport?.project?._id || selectedReport?.project;

  const reportServices = services.filter(
    (service) => (service.project?._id || service.project) === reportProjectId
  );

  const reportServiceIds = reportServices.map((service) => service._id);

  const reportDependencies = dependencies.filter(
    (dependency) =>
      reportServiceIds.includes(
        dependency.sourceService?._id || dependency.sourceService
      ) &&
      reportServiceIds.includes(
        dependency.dependentService?._id || dependency.dependentService
      )
  );

  const highRiskReleases = releases.filter(
    (release) =>
      release.riskLevel === "high" || release.riskLevel === "critical"
  );

  const menuItems = [
    "Dashboard",
    "Projects",
    "Services",
    "Dependencies",
    "Releases",
    "Test Results",
    "Risk Analysis",
    "Reports",
  ];

  if (authLoading) {
    return (
      <div className={`app ${theme}-theme`}>
        <main className="main">
          <p className="empty">Checking your session...</p>
        </main>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className={`app ${theme}-theme`}>
        <main className="main" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px" }}>
          <section className="panel" style={{ width: "100%", maxWidth: "440px", padding: "36px" }}>
            <div style={{ textAlign: "center", marginBottom: "28px" }}>
              <div className="welcome-icon" style={{ margin: "0 auto 18px" }}>RR</div>
              <p className="eyebrow">DEPLOYMENT INTELLIGENCE</p>
              <h1 style={{ marginBottom: "8px" }}>Welcome back</h1>
              <p>Sign in to access your ReleaseRadar workspace.</p>
            </div>
            <form onSubmit={handleLogin}>
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
                autoComplete="username"
                required
              />
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
              {loginError && <p className="empty">{loginError}</p>}
              <button type="submit" disabled={loginLoading} style={{ width: "100%", marginTop: "12px" }}>
                {loginLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>
            <div style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
              <button
                type="button"
                className="theme-toggle"
                onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? "☀ Light mode" : "☾ Dark mode"}
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className={`app ${theme}-theme`}>
      <aside className="sidebar">
        <h2>ReleaseRadar</h2>
        <nav>
          {menuItems.map((item) => (
            <a
              key={item}
              className={page === item ? "active" : ""}
              onClick={() => {
                setPage(item);
                setError("");
                setEditingId(null);
                setEditingServiceId(null);
                setEditingReleaseId(null);
                if (item !== "Risk Analysis") setRiskAnalysis(null);
                if (item !== "Reports") setReportGenerated(false);
              }}
            >
              {item}
            </a>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span>ReleaseRadar v1.0</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">RELEASERADAR / WORKSPACE</p>
            <h1>{page}</h1>
            <p>Deployment intelligence and release monitoring</p>
          </div>
          <div className="topbar-actions">
            <span className="system-status">
              <span className="status-dot"></span>
              System operational
            </span>
            <span className="system-status">
              {currentUser.name || currentUser.email} · {(currentUser.role || "viewer").toUpperCase()}
            </span>
            <button type="button" className="theme-toggle" onClick={handleLogout}>
              Sign out
            </button>
            <button
              type="button"
              className="theme-toggle"
              onClick={() =>
                setTheme((current) => current === "dark" ? "light" : "dark")
              }
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              <span>{theme === "dark" ? "☀" : "☾"}</span>
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </header>

        {error && <p className="empty">Error: {error}</p>}

        {loading ? (
          <p className="empty">Loading...</p>
        ) : (
          <>
            {page === "Dashboard" && (
              <>
                <section className="welcome">
                  <div>
                    <h2>Welcome to ReleaseRadar</h2>
                    <p>Monitor releases. Identify risks. Deploy with confidence.</p>
                  </div>
                  <div className="welcome-icon">RR</div>
                </section>

                <section className="stats">
                  <div className="stat-card">
                    <span>Total Projects</span>
                    <h2>{projects.length}</h2>
                    <p>Registered projects</p>
                  </div>
                  <div className="stat-card">
                    <span>Active Services</span>
                    <h2>{services.filter((service) => service.status === "active").length}</h2>
                    <p>Services being monitored</p>
                  </div>
                  <div className="stat-card">
                    <span>Total Releases</span>
                    <h2>{releases.length}</h2>
                    <p>Tracked deployments</p>
                  </div>
                  <div className="stat-card">
                    <span>High Risk Releases</span>
                    <h2>{highRiskReleases.length}</h2>
                    <p>Require attention</p>
                  </div>
                </section>

                <section className="content-grid">
                  <div className="panel">
                    <h3>Recent Releases</h3>
                    {releases.length === 0 ? (
                      <p className="empty">No releases available yet.</p>
                    ) : (
                      releases.slice(0, 5).map((release) => (
                        <div className="release-item" key={release._id}>
                          <div>
                            <strong>{release.version}</strong>
                            <p>{release.project?.name || "Unknown project"}</p>
                          </div>
                          <span className={`risk-${release.riskLevel}`}>
                            {release.riskLevel}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="panel">
                    <h3>Deployment Risk Overview</h3>
                    <div className="risk-empty">
                      <div className="risk-circle">
                        {releases.length
                          ? Math.round(
                            releases.reduce(
                              (total, release) => total + release.riskScore,
                              0
                            ) / releases.length
                          )
                          : "--"}
                      </div>
                      <p>Average deployment risk score</p>
                    </div>
                  </div>
                </section>

                <section className="panel activity">
                  <h3>Recent Activity</h3>
                  <p className="empty">
                    {projects.length + services.length + releases.length === 0
                      ? "No recent activity to display."
                      : `${projects.length} projects, ${services.length} services and ${releases.length} releases registered.`}
                  </p>
                </section>
              </>
            )}

            {page === "Projects" && (
              <>
                {isAdmin && (
                  <section className="panel">
                    <h3>Create New Project</h3>
                    <form onSubmit={createProject}>
                      <input
                        type="text"
                        placeholder="Project name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        required
                      />
                      <textarea
                        placeholder="Project description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                      />
                      <button type="submit" disabled={saving}>
                        {saving ? "Creating..." : "Create Project"}
                      </button>
                    </form>
                  </section>
                )}

                <section className="panel activity">
                  <h3>All Projects ({projects.length})</h3>
                  {projects.length === 0 ? (
                    <p className="empty">No projects created yet.</p>
                  ) : (
                    projects.map((project) => (
                      <div className="release-item" key={project._id}>
                        {isAdmin && editingId === project._id ? (
                          <form onSubmit={updateProject}>
                            <input
                              value={editName}
                              onChange={(event) => setEditName(event.target.value)}
                              required
                            />
                            <textarea
                              value={editDescription}
                              onChange={(event) => setEditDescription(event.target.value)}
                            />
                            <button type="submit" disabled={saving}>
                              {saving ? "Saving..." : "Save Changes"}
                            </button>
                            <button type="button" onClick={() => setEditingId(null)}>
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <>
                            <div>
                              <strong>{project.name}</strong>
                              <p>{project.description || "No description"}</p>
                              <span>{project.status}</span>
                            </div>
                            {isAdmin && (
                              <div>
                                <button onClick={() => startEditing(project)}>Edit</button>
                                <button onClick={() => deleteProject(project._id)}>Delete</button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

            {page === "Services" && (
              <>
                {isAdmin && (
                  <section className="panel">
                    <h3>Create New Service</h3>
                    {projects.length === 0 ? (
                      <p className="empty">Create a project before adding a service.</p>
                    ) : (
                      <form onSubmit={createService}>
                        <input
                          type="text"
                          placeholder="Service name"
                          value={serviceName}
                          onChange={(event) => setServiceName(event.target.value)}
                          required
                        />
                        <textarea
                          placeholder="Service description"
                          value={serviceDescription}
                          onChange={(event) => setServiceDescription(event.target.value)}
                        />
                        <select
                          value={serviceProject}
                          onChange={(event) => setServiceProject(event.target.value)}
                          required
                        >
                          <option value="">Select project</option>
                          {projects.map((project) => (
                            <option key={project._id} value={project._id}>
                              {project.name}
                            </option>
                          ))}
                        </select>
                        <button type="submit" disabled={saving}>
                          {saving ? "Creating..." : "Create Service"}
                        </button>
                      </form>
                    )}
                  </section>
                )}

                <section className="panel activity">
                  <h3>All Services ({services.length})</h3>
                  {services.length === 0 ? (
                    <p className="empty">No services created yet.</p>
                  ) : (
                    services.map((service) => (
                      <div className="release-item" key={service._id}>
                        {isAdmin && editingServiceId === service._id ? (
                          <form onSubmit={updateService}>
                            <input
                              value={editServiceName}
                              onChange={(event) => setEditServiceName(event.target.value)}
                              required
                            />
                            <textarea
                              value={editServiceDescription}
                              onChange={(event) => setEditServiceDescription(event.target.value)}
                            />
                            <select
                              value={editServiceProject}
                              onChange={(event) => setEditServiceProject(event.target.value)}
                              required
                            >
                              <option value="">Select project</option>
                              {projects.map((project) => (
                                <option key={project._id} value={project._id}>
                                  {project.name}
                                </option>
                              ))}
                            </select>
                            <button type="submit" disabled={saving}>
                              {saving ? "Saving..." : "Save Changes"}
                            </button>
                            <button type="button" onClick={() => setEditingServiceId(null)}>
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <>
                            <div>
                              <strong>{service.name}</strong>
                              <p>{service.description || "No description"}</p>
                              <p>Project: {service.project?.name || "Unknown project"}</p>
                              <span>{service.status}</span>
                            </div>
                            {isAdmin && (
                              <div>
                                <button onClick={() => startEditingService(service)}>Edit</button>
                                <button onClick={() => deleteService(service._id)}>Delete</button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

            {page === "Dependencies" && (
              <>
                {isAdmin && (
                  <section className="panel">
                    <h3>Create Service Dependency</h3>
                    {services.length < 2 ? (
                      <p className="empty">Create at least two services first.</p>
                    ) : (
                      <form onSubmit={createDependency}>
                        <select
                          value={sourceService}
                          onChange={(event) => setSourceService(event.target.value)}
                          required
                        >
                          <option value="">Select source service</option>
                          {services.map((service) => (
                            <option key={service._id} value={service._id}>
                              {service.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={dependentService}
                          onChange={(event) => setDependentService(event.target.value)}
                          required
                        >
                          <option value="">Select dependent service</option>
                          {services.map((service) => (
                            <option key={service._id} value={service._id}>
                              {service.name}
                            </option>
                          ))}
                        </select>
                        <button type="submit" disabled={saving}>
                          {saving ? "Creating..." : "Add Dependency"}
                        </button>
                      </form>
                    )}
                  </section>
                )}

                <section className="panel activity">
                  <h3>Service Dependencies ({dependencies.length})</h3>
                  {dependencies.length === 0 ? (
                    <p className="empty">No dependencies created yet.</p>
                  ) : (
                    dependencies.map((dependency) => (
                      <div className="release-item" key={dependency._id}>
                        <div>
                          <strong>{dependency.sourceService?.name || "Unknown service"}</strong>
                          <p>depends on</p>
                          <strong>{dependency.dependentService?.name || "Unknown service"}</strong>
                        </div>
                        {isAdmin && (
                          <button onClick={() => deleteDependency(dependency._id)}>
                            Delete
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

            {page === "Releases" && (
              <>
                {isAdmin && (
                  <section className="panel">
                    <h3>Create New Release</h3>
                    {projects.length === 0 ? (
                      <p className="empty">Create a project before adding a release.</p>
                    ) : (
                      <form onSubmit={createRelease}>
                        <input
                          type="text"
                          placeholder="Release version (e.g. v1.0.0)"
                          value={releaseVersion}
                          onChange={(event) => setReleaseVersion(event.target.value)}
                          required
                        />
                        <textarea
                          placeholder="Release description"
                          value={releaseDescription}
                          onChange={(event) => setReleaseDescription(event.target.value)}
                        />
                        <select
                          value={releaseProject}
                          onChange={(event) => setReleaseProject(event.target.value)}
                          required
                        >
                          <option value="">Select project</option>
                          {projects.map((project) => (
                            <option key={project._id} value={project._id}>
                              {project.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={releaseEnvironment}
                          onChange={(event) => setReleaseEnvironment(event.target.value)}
                        >
                          <option value="development">Development</option>
                          <option value="staging">Staging</option>
                          <option value="production">Production</option>
                        </select>
                        <button type="submit" disabled={saving}>
                          {saving ? "Creating..." : "Create Release"}
                        </button>
                      </form>
                    )}
                  </section>
                )}

                <section className="panel activity">
                  <h3>All Releases ({releases.length})</h3>
                  {releases.length === 0 ? (
                    <p className="empty">No releases created yet.</p>
                  ) : (
                    releases.map((release) => (
                      <div className="release-item" key={release._id}>
                        {isAdmin && editingReleaseId === release._id ? (
                          <form onSubmit={updateRelease}>
                            <input
                              value={editReleaseVersion}
                              onChange={(event) => setEditReleaseVersion(event.target.value)}
                              required
                            />
                            <textarea
                              value={editReleaseDescription}
                              onChange={(event) => setEditReleaseDescription(event.target.value)}
                            />
                            <select
                              value={editReleaseProject}
                              onChange={(event) => setEditReleaseProject(event.target.value)}
                              required
                            >
                              <option value="">Select project</option>
                              {projects.map((project) => (
                                <option key={project._id} value={project._id}>
                                  {project.name}
                                </option>
                              ))}
                            </select>
                            <select
                              value={editReleaseEnvironment}
                              onChange={(event) => setEditReleaseEnvironment(event.target.value)}
                            >
                              <option value="development">Development</option>
                              <option value="staging">Staging</option>
                              <option value="production">Production</option>
                            </select>
                            <select
                              value={editReleaseStatus}
                              onChange={(event) => setEditReleaseStatus(event.target.value)}
                            >
                              <option value="planned">Planned</option>
                              <option value="in-progress">In Progress</option>
                              <option value="deployed">Deployed</option>
                              <option value="failed">Failed</option>
                              <option value="rolled-back">Rolled Back</option>
                            </select>
                            <button type="submit" disabled={saving}>
                              {saving ? "Saving..." : "Save Changes"}
                            </button>
                            <button type="button" onClick={() => setEditingReleaseId(null)}>
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <>
                            <div>
                              <strong>{release.version}</strong>
                              <p>{release.description || "No description"}</p>
                              <p>Project: {release.project?.name || "Unknown project"}</p>
                              <p>Environment: {release.environment}</p>
                              <p>Status: {release.status}</p>
                              <p>Risk: {release.riskScore} ({release.riskLevel})</p>
                            </div>
                            {isAdmin && (
                              <div>
                                <button onClick={() => startEditingRelease(release)}>Edit</button>
                                <button onClick={() => deleteRelease(release._id)}>Delete</button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

            {page === "Test Results" && (
              <>
                {isAdmin && (
                  <section className="panel">
                    <h3>Record Test Result</h3>
                    {releases.length === 0 || services.length === 0 ? (
                      <p className="empty">
                        Create a release and at least one service before recording test results.
                      </p>
                    ) : (
                      <form onSubmit={createTestResult}>
                        <select
                          value={testRelease}
                          onChange={(event) => setTestRelease(event.target.value)}
                          required
                        >
                          <option value="">Select release</option>
                          {releases.map((release) => (
                            <option key={release._id} value={release._id}>
                              {release.version}
                            </option>
                          ))}
                        </select>
                        <select
                          value={testService}
                          onChange={(event) => setTestService(event.target.value)}
                          required
                        >
                          <option value="">Select service</option>
                          {services.map((service) => (
                            <option key={service._id} value={service._id}>
                              {service.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Test name"
                          value={testName}
                          onChange={(event) => setTestName(event.target.value)}
                          required
                        />
                        <select
                          value={testStatus}
                          onChange={(event) => setTestStatus(event.target.value)}
                        >
                          <option value="passed">Passed</option>
                          <option value="failed">Failed</option>
                          <option value="pending">Pending</option>
                        </select>
                        <input
                          type="number"
                          min="0"
                          placeholder="Duration in seconds"
                          value={testDuration}
                          onChange={(event) => setTestDuration(event.target.value)}
                        />
                        <textarea
                          placeholder="Test details"
                          value={testDetails}
                          onChange={(event) => setTestDetails(event.target.value)}
                        />
                        <button type="submit" disabled={saving}>
                          {saving ? "Saving..." : "Add Test Result"}
                        </button>
                      </form>
                    )}
                  </section>
                )}

                <section className="panel activity">
                  <h3>All Test Results ({testResults.length})</h3>
                  {testResults.length === 0 ? (
                    <p className="empty">No test results recorded yet.</p>
                  ) : (
                    testResults.map((test) => (
                      <div className="release-item" key={test._id}>
                        <div>
                          <strong>{test.testName}</strong>
                          <p>Release: {test.release?.version || "Unknown release"}</p>
                          <p>Service: {test.service?.name || "Unknown service"}</p>
                          <p>Duration: {test.duration} seconds</p>
                          <p>{test.details || "No details"}</p>
                        </div>
                        <span className={`risk-${test.status === "failed" ? "critical" : test.status === "pending" ? "medium" : "low"}`}>
                          {test.status}
                        </span>
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

            {page === "Risk Analysis" && (
              <>
                <section className="panel">
                  <h3>Analyze Deployment Risk</h3>
                  <p className="empty">
                    Select a release to calculate its deployment risk from recorded test results and service dependencies.
                  </p>
                  {releases.length === 0 ? (
                    <p className="empty">Create a release before analyzing risk.</p>
                  ) : (
                    <form onSubmit={analyzeRisk}>
                      <select
                        value={riskRelease}
                        onChange={(event) => {
                          setRiskRelease(event.target.value);
                          setRiskAnalysis(null);
                        }}
                        required
                      >
                        <option value="">Select release</option>
                        {releases.map((release) => (
                          <option key={release._id} value={release._id}>
                            {release.version} - {release.project?.name || "Unknown project"}
                          </option>
                        ))}
                      </select>
                      <button type="submit" disabled={analyzingRisk}>
                        {analyzingRisk ? "Analyzing..." : "Analyze Risk"}
                      </button>
                    </form>
                  )}
                </section>

                {riskAnalysis && (
                  <>
                    <section className="stats">
                      <div className="stat-card">
                        <span>Release</span>
                        <h2>{riskAnalysis.release}</h2>
                        <p>Selected release version</p>
                      </div>
                      <div className="stat-card">
                        <span>Risk Score</span>
                        <h2>{riskAnalysis.risk?.score ?? 0}/100</h2>
                        <p>Calculated deployment risk</p>
                      </div>
                      <div className="stat-card">
                        <span>Risk Level</span>
                        <h2 className={`risk-${riskAnalysis.risk?.level || "low"}`}>
                          {(riskAnalysis.risk?.level || "low").toUpperCase()}
                        </h2>
                        <p>Deployment risk classification</p>
                      </div>
                    </section>

                    <section className="panel activity">
                      <h3>Risk Explanation</h3>
                      <p>{riskAnalysis.risk?.reason || "No risk explanation available."}</p>
                    </section>

                    <section className="panel activity">
                      <h3>Deployment Recommendation</h3>
                      {riskAnalysis.risk?.level === "critical" || riskAnalysis.risk?.level === "high" ? (
                        <p>
                          Deployment is not recommended. Investigate failed tests and resolve outstanding issues before deployment.
                        </p>
                      ) : riskAnalysis.risk?.level === "medium" ? (
                        <p>
                          Review pending tests and service dependencies before proceeding with deployment.
                        </p>
                      ) : (
                        <p>
                          The calculated risk is low. Review the test results and proceed according to your deployment process.
                        </p>
                      )}
                    </section>
                  </>
                )}

                <section className="panel activity">
                  <h3>Release Risk Status</h3>
                  {releases.length === 0 ? (
                    <p className="empty">No releases available.</p>
                  ) : (
                    releases.map((release) => (
                      <div className="release-item" key={release._id}>
                        <div>
                          <strong>{release.version}</strong>
                          <p>{release.project?.name || "Unknown project"}</p>
                          <p>Current score: {release.riskScore}/100</p>
                        </div>
                        <span className={`risk-${release.riskLevel}`}>
                          {release.riskLevel}
                        </span>
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

            {page === "Reports" && (
              <>
                <section className="panel">
                  <h3>Generate Deployment Report</h3>
                  <p className="empty">
                    Select a release to generate a report containing its deployment risk, test results and service dependencies.
                  </p>

                  {releases.length === 0 ? (
                    <p className="empty">Create a release before generating a report.</p>
                  ) : (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (!reportRelease) {
                          setError("Please select a release");
                          return;
                        }
                        setError("");
                        setReportGenerated(true);
                      }}
                    >
                      <select
                        value={reportRelease}
                        onChange={(event) => {
                          setReportRelease(event.target.value);
                          setReportGenerated(false);
                        }}
                        required
                      >
                        <option value="">Select release</option>
                        {releases.map((release) => (
                          <option key={release._id} value={release._id}>
                            {release.version} - {release.project?.name || "Unknown project"}
                          </option>
                        ))}
                      </select>
                      <button type="submit">Generate Report</button>
                    </form>
                  )}
                </section>

                {reportGenerated && selectedReport && (
                  <section className="panel activity">
                    <div className="report-header">
                      <div>
                        <h2>ReleaseRadar Deployment Report</h2>
                        <p>Deployment intelligence and release monitoring</p>
                      </div>
                      <button type="button" onClick={() => window.print()}>
                        Print / Save as PDF
                      </button>
                    </div>

                    <div className="report-section">
                      <h3>Release Information</h3>
                      <p><strong>Release:</strong> {selectedReport.version}</p>
                      <p><strong>Project:</strong> {selectedReport.project?.name || "Unknown project"}</p>
                      <p><strong>Environment:</strong> {selectedReport.environment}</p>
                      <p><strong>Deployment Status:</strong> {selectedReport.status}</p>
                      <p><strong>Description:</strong> {selectedReport.description || "No description"}</p>
                    </div>

                    <div className="report-section">
                      <h3>Deployment Risk Summary</h3>
                      <p><strong>Risk Score:</strong> {selectedReport.riskScore}/100</p>
                      <p><strong>Risk Level:</strong> {(selectedReport.riskLevel || "low").toUpperCase()}</p>
                      <p><strong>Risk Assessment:</strong> {
                        selectedReport.riskLevel === "critical"
                          ? "Critical risk. Deployment is not recommended."
                          : selectedReport.riskLevel === "high"
                            ? "High risk. Resolve important issues before deployment."
                            : selectedReport.riskLevel === "medium"
                              ? "Medium risk. Review test results and dependencies before deployment."
                              : "Low recorded risk. Review the available test results before deployment."
                      }</p>
                    </div>

                    <div className="report-section">
                      <h3>Test Result Summary</h3>
                      <div className="stats">
                        <div className="stat-card">
                          <span>Total Tests</span>
                          <h2>{reportTests.length}</h2>
                        </div>
                        <div className="stat-card">
                          <span>Passed</span>
                          <h2>{reportPassed}</h2>
                        </div>
                        <div className="stat-card">
                          <span>Failed</span>
                          <h2>{reportFailed}</h2>
                        </div>
                        <div className="stat-card">
                          <span>Pending</span>
                          <h2>{reportPending}</h2>
                        </div>
                      </div>

                      {reportTests.length === 0 ? (
                        <p className="empty">No test results recorded for this release.</p>
                      ) : (
                        reportTests.map((test) => (
                          <div className="release-item" key={test._id}>
                            <div>
                              <strong>{test.testName}</strong>
                              <p>Service: {test.service?.name || "Unknown service"}</p>
                              <p>Duration: {test.duration} seconds</p>
                              <p>{test.details || "No details"}</p>
                            </div>
                            <span className={`risk-${test.status === "failed" ? "critical" : test.status === "pending" ? "medium" : "low"}`}>
                              {test.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="report-section">
                      <h3>Service Summary</h3>
                      <p><strong>Total Services:</strong> {reportServices.length}</p>
                      <p><strong>Total Dependencies:</strong> {reportDependencies.length}</p>

                      {reportServices.length === 0 ? (
                        <p className="empty">No services registered for this project.</p>
                      ) : (
                        reportServices.map((service) => (
                          <div className="release-item" key={service._id}>
                            <div>
                              <strong>{service.name}</strong>
                              <p>{service.description || "No description"}</p>
                              <p>Status: {service.status}</p>
                            </div>
                          </div>
                        ))
                      )}

                      {reportDependencies.map((dependency) => (
                        <div className="release-item" key={dependency._id}>
                          <div>
                            <strong>{dependency.sourceService?.name || "Unknown service"}</strong>
                            <p>depends on</p>
                            <strong>{dependency.dependentService?.name || "Unknown service"}</strong>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="report-section">
                      <h3>Deployment Recommendation</h3>
                      <p>
                        {selectedReport.riskLevel === "critical" || selectedReport.riskLevel === "high"
                          ? "Do not proceed with deployment until the identified risks have been investigated and resolved."
                          : selectedReport.riskLevel === "medium"
                            ? "Review failed or pending tests and service dependencies before proceeding."
                            : "The recorded risk is low. Review the test results and follow the organization's deployment process."}
                      </p>
                    </div>

                    <p className="empty">
                      Report generated by ReleaseRadar. Risk scores are calculated using the application's recorded test results and dependency data.
                    </p>
                  </section>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
