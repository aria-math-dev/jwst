def pytest_addoption(parser):
    parser.addoption("--browsers", default="chromium", help="comma list of chromium, firefox, webkit")


def pytest_generate_tests(metafunc):
    if "browser" in metafunc.fixturenames:
        metafunc.parametrize(
            "browser", metafunc.config.getoption("--browsers").split(","), indirect=True, scope="session"
        )
