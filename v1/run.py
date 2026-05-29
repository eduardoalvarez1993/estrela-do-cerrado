import os
import sys
import logging
from datetime import date
from logging.handlers import RotatingFileHandler
from config.settings import DEBUG
from core.ambiente import iniciar_ambiente, encerrar_ambiente
from core.driver import create_driver, quit_driver
from core.base_page import take_screenshot
from flows.login_flow import executar_login
from flows.solicitacoes_flow import executar_solicitacoes

# ── Logging ──────────────────────────────────────────────────────────────────
os.makedirs("logs", exist_ok=True)

log_level = logging.DEBUG if DEBUG else logging.INFO
log_format = "[%(asctime)s] [%(levelname)s] [%(name)s] %(message)s"
log_date_fmt = "%Y-%m-%d %H:%M:%S"

handlers = [
    logging.StreamHandler(sys.stdout),
    RotatingFileHandler(
        f"logs/{date.today()}.log",
        maxBytes=5 * 1024 * 1024,
        backupCount=5,
        encoding="utf-8",
    ),
]

logging.basicConfig(level=log_level, format=log_format, datefmt=log_date_fmt, handlers=handlers)

# Silencia bibliotecas externas verbosas
for lib in ("urllib3", "selenium", "appium", "WDM"):
    logging.getLogger(lib).setLevel(logging.WARNING)

logger = logging.getLogger(__name__)

# ── Main ──────────────────────────────────────────────────────────────────────
def main():
    logger.info("==============================")
    logger.info("  AUTOMACAO SQUADRA - INICIO  ")
    logger.info("==============================")

    driver = None
    try:
        iniciar_ambiente()
        driver = create_driver()
        sucesso = executar_login(driver)

        if not sucesso:
            logger.warning("Fluxo concluído com falha no login.")
            sys.exit(1)

        sucesso_sol = executar_solicitacoes(driver)
        if sucesso_sol:
            logger.info("Fluxo de solicitações concluído com sucesso.")
        else:
            logger.warning("Fluxo de solicitações concluído com falha.")
            sys.exit(1)

    except Exception as e:
        logger.exception(f"Erro inesperado: {e}")
        if driver:
            take_screenshot(driver, "erro_inesperado")
        sys.exit(1)

    finally:
        quit_driver(driver)
        encerrar_ambiente()
        logger.info("==============================")
        logger.info("  AUTOMACAO SQUADRA - FIM     ")
        logger.info("==============================")


if __name__ == "__main__":
    main()
