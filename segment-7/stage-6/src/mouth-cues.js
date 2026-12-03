// Written by tools/make-mouth-cues.mjs. Do not edit by hand.
// The narrator's mouth for each clip she speaks: start time in seconds, then
// the mouth shape from that moment (X is closed). A clip with no entry here is
// not hers, and she stays still for it.
export const MOUTH = {
  "assets/audio/teach-intro": [0,"C",0.14,"E",0.25,"A",0.32,"D",0.5,"A",0.58,"B",0.67,"X",1.37,"B",1.44,"A",1.51,"X",2.42,"C",2.71,"X",2.96,"D",3.15,"C",3.25,"F",3.32,"D",3.5,"C",3.56,"B",3.69,"X",3.89,"C",3.98,"A",4.06,"B",4.14,"D",4.21,"C",4.37,"E",4.47,"C",4.66,"D",4.72,"C",4.94,"E",5.12,"B",5.24,"A",5.3,"X"],
  "assets/audio/teach-and": [0,"D",0.09,"C",0.38,"B",0.51,"X",1.24,"B",1.33,"E",1.41,"B",1.5,"D",1.61,"A",1.73,"F",1.8,"B",1.99,"X"],
  "assets/audio/teach-but": [0,"C",0.27,"B",0.34,"A",0.41,"X",0.73,"B",0.82,"A",1.01,"B",1.19,"A",1.29,"D",1.48,"B",1.55,"E",1.66,"A",1.92,"X"],
  "assets/audio/teach-because": [0,"C",0.01,"D",0.31,"A",0.55,"D",0.94,"A",1.37,"C",1.68,"A",1.8,"C",1.98,"F",2.06,"A",2.15,"X"],
};
