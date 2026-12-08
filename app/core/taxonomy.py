"""Fixed vocabularies the Observer's perception step must choose from. The model never invents a category."""

KINDS = [
    "door", "window", "opening", "stairs", "elevator",
    "table", "desk", "tablet_arm_chair", "chair", "bed", "sofa",
    "bookshelf", "cabinet", "wardrobe", "clothes_rack",
    "pendant_light", "ceiling_light", "track_light", "ceiling_fan", "projector",
    "tv", "monitor", "mirror", "wall_art", "projector_screen", "whiteboard",
    "appliance", "stove", "fireplace", "candle", "heater",
    "curtain", "blinds", "plant", "clutter", "cable", "pet", "other",
]
MATERIALS = ["glass", "wood", "metal", "fabric", "plastic", "stone", "mixed", "unknown"]
SPACE_TYPES = ["living_room", "bedroom", "kitchen", "office", "meeting_room", "classroom", "auditorium", "hallway", "other"]
CROWD = ["none", "few", "many"]
SEATING = ["none", "loose_chairs", "tablet_arm_chairs", "fixed_rows", "sofa_or_bed"]
IMAGE_QUALITY = ["ok", "dark", "blurry", "partial"]

ATTR_BOOL = ["overhead", "wall_mounted", "tall", "heat_or_flame", "flammable_soft", "blocks_path", "sturdy", "gap_under"]
ATTR_TRI = ["anchored", "leads_outside"]  # yes | no | unknown
TRI = ["yes", "no", "unknown"]

# Groups used by the rules
EXIT_KINDS = {"door", "opening", "stairs"}
SHELTER_KINDS = {"table", "desk"}
OVERHEAD_HIGH_KINDS = {"pendant_light", "ceiling_fan", "projector"}
OVERHEAD_MID_KINDS = {"ceiling_light", "track_light"}
TOPPLE_KINDS = {"bookshelf", "wardrobe", "cabinet", "clothes_rack"}
WALL_KINDS = {"tv", "monitor", "wall_art", "mirror"}
FIRE_KINDS = {"stove", "fireplace", "candle", "heater"}
TRIP_KINDS = {"clutter", "cable"}
NOT_GLASS_HAZARD = {"projector_screen", "whiteboard"}
SOFT_KINDS = {"curtain", "blinds", "sofa"}
PET_HIDE_KINDS = {"bed", "sofa"}
