from pydantic import BaseModel, Field
from pydantic_settings import SettingsConfigDict

from photobooth import CONFIG_PATH
from photobooth.services.config.baseconfig import BaseConfig


class Common(BaseModel):

    plugin_enabled: bool = Field(
        default=True,
        description="Overlay Analyzer aktivieren"
    )

    overlap: int = Field(
        default=5,
        ge=0,
        le=100,
        description="Standard-Ueberlappung in Pixel"
    )

    min_area_percent: float = Field(
        default=0.5,
        ge=0,
        le=100,
        multiple_of=0.1,
        description="Minimale Fotoflaeche in Prozent"
    )


class OverlayAnalyzerConfig(BaseConfig):

    model_config = SettingsConfigDict(
        title="Overlay Analyzer",
        json_file=f"{CONFIG_PATH}overlayanalyzer.json"
    )

    common: Common = Field(default_factory=Common)
