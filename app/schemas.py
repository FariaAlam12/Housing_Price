"""The shape of the data going into and out of the API."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class HouseFeatures(BaseModel):
    """Request body. The field names must match the model's training columns."""

    # Reject any field that is not listed below
    model_config = ConfigDict(extra="forbid")

    # ge = greater than or equal to, le = less than or equal to.
    # The limits are the ranges the model saw during training.
    area: int = Field(ge=1650, le=16200)
    bedrooms: int = Field(ge=1, le=6)
    bathrooms: int = Field(ge=1, le=4)
    stories: int = Field(ge=1, le=4)
    parking: int = Field(ge=0, le=3)

    # Literal allows only these exact spellings
    airconditioning: Literal["yes", "no"]
    furnishingstatus: Literal["furnished", "semi-furnished", "unfurnished"]


class PredictionResponse(BaseModel):
    predicted_price: float
