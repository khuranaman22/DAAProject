#include <iostream>
#include <fstream>
#include <vector>
#include <string>
#include <unordered_map>

using namespace std;

struct Student {

    int id;
    string name;
    vector<int> prefs;
};

struct Course {

    int id;
    string name;
    int capacity;
};

vector<Student> students;
vector<Course> courses;

vector<vector<int>> graph;

vector<int> allocation;

void loadCourses() {

    ifstream file("courses.txt");

    Course c;

    while(file >> c.id >> c.name >> c.capacity) {

        courses.push_back(c);
    }
}

void loadStudents() {

    ifstream file("students.txt");

    while(true) {

        Student s;

        if(!(file >> s.id >> s.name)) {
            break;
        }

        int pref;

        while(file.peek() != '\n' && file >> pref) {

            s.prefs.push_back(pref);
        }

        students.push_back(s);
    }
}

void buildGraph() {

    graph.resize(students.size());

    unordered_map<int,int> mp;

    for(int i=0;i<courses.size();i++) {

        mp[courses[i].id] = i;
    }

    for(int i=0;i<students.size();i++) {

        for(int p : students[i].prefs) {

            if(mp.find(p) != mp.end()) {

                graph[i].push_back(mp[p]);
            }
        }
    }
}

bool dfs(
    int s,
    vector<int>& seats,
    vector<vector<int>>& assigned,
    vector<bool>& vis
) {

    for(int c : graph[s]) {

        if(vis[c]) {
            continue;
        }

        vis[c] = true;

        if(seats[c] > 0) {

            seats[c]--;

            assigned[c].push_back(s);

            return true;
        }

        for(int &other : assigned[c]) {

            if(dfs(other, seats, assigned, vis)) {

                other = s;

                return true;
            }
        }
    }

    return false;
}

void solve() {

    allocation.assign(students.size(), -1);

    vector<int> seats;

    vector<vector<int>> assigned(courses.size());

    for(auto &c : courses) {

        seats.push_back(c.capacity);
    }

    for(int i=0;i<students.size();i++) {

        vector<bool> vis(courses.size(), false);

        dfs(i, seats, assigned, vis);
    }

    for(int i=0;i<courses.size();i++) {

        for(int s : assigned[i]) {

            allocation[s] = i;
        }
    }
}

void saveResult() {

    ofstream out("result.json");

    out << "{";

    out << "\"assigned\":[";

    bool first = true;

    for(int i=0;i<students.size();i++) {

        if(allocation[i] != -1) {

            if(!first) {
                out << ",";
            }

            out << "{";

            out << "\"student\":\""
                << students[i].name
                << "\",";

            out << "\"course\":\""
                << courses[allocation[i]].name
                << "\"";

            out << "}";

            first = false;
        }
    }

    out << "]";

    out << "}";

    out.close();
}

int main() {

    loadCourses();

    loadStudents();

    buildGraph();

    solve();

    saveResult();

    cout << "Allocation Complete";

    return 0;
}