"""Planet data. size/orbit are visual units, not to astronomical scale."""
KEYS = ("name", "color", "size", "orbit", "distance", "diameter", "year", "day",
        "temp", "days", "spin", "about")
ROWS = [
 ("Sun","#ffb13b",5,0,"0 km","1,392,700 km","-","about 25-35 days","5,500 °C (surface)",0,25,"The star holding the system together, with about 99.8% of its mass."),
 ("Mercury","#a9a29a",.7,10,"57.9 million km","4,879 km","88 days","59 days","167 °C",88,59,"The smallest planet, cratered and nearly airless."),
 ("Venus","#e3bd72",1.15,14,"108.2 million km","12,104 km","225 days","243 days (backwards)","464 °C",225,-243,"A thick carbon dioxide atmosphere makes it the hottest planet."),
 ("Earth","#4a90e2",1.25,19,"149.6 million km","12,756 km","365.25 days","23.9 hours","15 °C",365,1,"The only world known to support life."),
 ("Mars","#d0603a",.9,24,"227.9 million km","6,792 km","687 days","24.6 hours","-65 °C",687,1.03,"A cold desert with giant volcanoes and canyons."),
 ("Jupiter","#d2a679",3,33,"778.5 million km","142,984 km","11.9 years","9.9 hours","-110 °C",4333,.41,"The largest planet, banded with storms."),
 ("Saturn","#dcc590",2.5,43,"1.43 billion km","120,536 km","29.5 years","10.7 hours","-140 °C",10759,.45,"A gas giant circled by bright rings of ice and rock."),
 ("Uranus","#8fdde0",1.8,53,"2.87 billion km","51,118 km","84 years","17.2 hours (backwards)","-195 °C",30687,-.72,"An ice giant tipped on its side."),
 ("Neptune","#3f66e0",1.75,62,"4.50 billion km","49,528 km","165 years","16.1 hours","-200 °C",60190,.67,"A deep blue ice giant with very fast winds."),
 ("Moon","#b9b9b6",.42,0,"384,400 km from Earth","3,475 km","27.3 days around Earth","27.3 days","-20 °C",27,27,"Earth's only natural satellite. It always shows us the same face."),
]
PLANETS = [dict(zip(KEYS, r)) for r in ROWS]
