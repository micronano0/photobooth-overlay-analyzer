"""Runtime extension for Photobooth 9.0.0 collage geometry."""
from PIL import Image, ImageDraw, ImageOps, ImageChops

MARKER = ' [ellipse]'
_original = None
_class = None


def ellipse_mask(image):
    image = image.convert('RGBA')
    w, h = image.size
    scale = 4 if w*h <= 4_000_000 else 2 if w*h <= 16_000_000 else 1
    mask = Image.new('L', (w*scale, h*scale))
    ImageDraw.Draw(mask).ellipse((0, 0, w*scale-1, h*scale-1), fill=255)
    if scale != 1:
        mask = mask.resize((w,h), Image.Resampling.LANCZOS)
    image.putalpha(ImageChops.multiply(image.getchannel('A'), mask))
    return image


def install():
    global _original, _class
    if _original is not None:
        return
    from photobooth.services.mediaprocessing.steps.collage import MergeCollageStep
    original = MergeCollageStep.__call__
    def merge(self, context, next_step):
        if not any(d.description.endswith(MARKER) for d in self.collage_merge_definition):
            return original(self, context, next_step)
        pairs = zip(self.collage_merge_definition, context.images, strict=True)
        for d, img in sorted(pairs, key=lambda p:p[0].pos_z):
            img = ImageOps.fit(img, (d.width,d.height), method=Image.Resampling.BICUBIC)
            if d.description.endswith(MARKER):
                img = ellipse_mask(img)
            img, ox, oy = MergeCollageStep.rotate(img, d.rotate)
            context.canvas.alpha_composite(img, dest=(d.pos_x-ox,d.pos_y-oy))
        next_step(context)
    _class = MergeCollageStep
    _original = original
    MergeCollageStep.__call__ = merge


def uninstall():
    global _original, _class
    if _original is not None:
        _class.__call__ = _original
        _original = _class = None
