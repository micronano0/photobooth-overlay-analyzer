import json
from urllib.request import Request, urlopen

import argparse
import sys


def get_base_url():
    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument("--port", type=int, default=8000)

    args, _ = parser.parse_known_args(sys.argv[1:])

    return f"http://127.0.0.1:{args.port}"


BASE_URL = get_base_url()


def get_config(token):
    request = Request(
        BASE_URL + "/api/admin/config/app",
        headers={
            "Authorization": "Bearer " + token
        }
    )

    with urlopen(request, timeout=30) as response:
        return json.load(response)


def update_config(token, config, reload=True):
    reload_value = "true" if reload else "false"

    request = Request(
        BASE_URL + "/api/admin/config/app?reload=" + reload_value,
        data=json.dumps(config).encode("utf-8"),
        headers={
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json"
        },
        method="PATCH"
    )

    with urlopen(request, timeout=120) as response:
        return response.status

