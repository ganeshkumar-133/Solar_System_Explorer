"""Builds one self-contained HTML document and hands it to Streamlit."""
import json
import streamlit.components.v1 as st_components
from config import APP_TITLE, SETTINGS
from solar_system import PLANETS
from utils import read_asset

def build_html() -> str:
    data = json.dumps({"title": APP_TITLE, "settings": SETTINGS, "planets": PLANETS}).replace("</", "<\\/")
    html = read_asset("index.html")
    parts = {"/*CSS*/": read_asset("style.css"), "/*THREE*/": read_asset("assets/three.min.js"),
             "/*ORBIT*/": read_asset("assets/OrbitControls.js"), "/*DATA*/": "window.APP=" + data,
             "/*GFX*/": read_asset("graphics.js"),
             "/*APP*/": read_asset("script.js")}
    for marker, text in parts.items():
        html = html.replace(marker, text)
    return html

def render_solar_system() -> None:
    st_components.html(build_html(), height=800, scrolling=False)
