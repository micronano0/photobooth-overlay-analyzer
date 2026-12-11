import logging

from photobooth.plugins import hookimpl
from photobooth.plugins.base_plugin import BasePlugin

from .config import OverlayAnalyzerConfig
from .shape_masks import install, uninstall

logger = logging.getLogger(__name__)


class Overlayanalyzer(BasePlugin[OverlayAnalyzerConfig]):

    def __init__(self):
        super().__init__()
        self._config = OverlayAnalyzerConfig()

    @hookimpl
    def photobooth_plugin_config(self):
        return OverlayAnalyzerConfig

    @hookimpl
    def photobooth_plugin_loaded(
        self, config: OverlayAnalyzerConfig
    ):
        self._config = config
        logger.info("[OverlayAnalyzer] Konfiguration geladen.")

    @hookimpl
    def start(self):
        if not self._config.common.plugin_enabled:
            logger.info("[OverlayAnalyzer] Deaktiviert.")
            return

        install()
        logger.info("[OverlayAnalyzer] v1.0.0 gestartet.")

    @hookimpl
    def stop(self):
        uninstall()
        logger.info("[OverlayAnalyzer] Gestoppt.")
