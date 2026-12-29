// One question per line: the text | the time | the pages of Wikipedia with the answer. The line
// above each part tells how the text becomes a question. Two dates mean the time between them, and
// years before our era start with a minus. Run "npm run check" after changing the questions.

export const HISTORY = `
# event | How long did {} last?
the Hundred Years' War | 1337-05-24/1453-10-19 | Hundred Years' War
the shortest war in history, between Britain and Zanzibar | 38 min | Anglo-Zanzibar War
World War I | 1914-07-28/1918-11-11 | World War I
World War II | 1939-09-01/1945-09-02 | World War II
the American Civil War | 1861-04-12/1865-05-26 | American Civil War
the American Revolutionary War | 1775-04-19/1783-09-03 | American Revolutionary War
the Falklands War | 1982-04-02/1982-06-14 | Falklands War
the Korean War | 1950-06-25/1953-07-27 | Korean War
the Spanish Civil War | 1936-07-17/1939-04-01 | Spanish Civil War
the Crimean War | 1853-10-16/1856-03-30 | Crimean War
the Vietnam War | 1955-11-01/1975-04-30 | Vietnam War
the war between Iran and Iraq in the 1980s | 1980-09-22/1988-08-20 | Iran–Iraq War
the Winter War between Finland and the Soviet Union | 1939-11-30/1940-03-13 | Winter War
the Battle of Stalingrad | 1942-07-17/1943-02-02 | Battle of Stalingrad
the Battle of Verdun | 1916-02-21/1916-12-18 | Battle of Verdun
the Battle of the Somme | 1916-07-01/1916-11-18 | Battle of the Somme
the Battle of Britain | 1940-07-10/1940-10-31 | Battle of Britain
the Siege of Leningrad | 1941-09-08/1944-01-27 | Siege of Leningrad
the Warsaw Uprising of 1944 | 1944-08-01/1944-10-02 | Warsaw Uprising
the Warsaw Ghetto Uprising | 1943-04-19/1943-05-16 | Warsaw Ghetto Uprising
the Normandy landings and the battle after them | 1944-06-06/1944-08-30 | Operation Overlord
the Cuban Missile Crisis | 1962-10-16/1962-10-28 | Cuban Missile Crisis
the Berlin Blockade | 1948-06-24/1949-05-12 | Berlin Blockade
Prohibition in the United States | 1920-01-17/1933-12-05 | Prohibition in the United States
the French Revolution | 1789-05-05/1799-11-09 | French Revolution
the Reign of Terror in France | 1793-09-05/1794-07-28 | Reign of Terror
the Paris Commune | 1871-03-18/1871-05-28 | Paris Commune
the Hundred Days of Napoleon, from Paris to his second fall | 1815-03-20/1815-07-08 | Hundred Days
the Great Fire of London | 1666-09-02/1666-09-06 | Great Fire of London
the Great Chicago Fire | 1871-10-08/1871-10-10 | Great Chicago Fire
the Iran hostage crisis | 1979-11-04/1981-01-20 | Iran hostage crisis
the Ming dynasty in China | 1368/1644 | Ming dynasty
the Tang dynasty in China | 618/907 | Tang dynasty
the Qin dynasty, the first of the Chinese Empire | -221/-206 | Qin dynasty
the Ottoman Empire | 1299/1922 | Ottoman Empire
the Inca Empire | 1438/1533 | Inca Empire
the Western Roman Empire after its split from the east | 395/476 | Western Roman Empire
the Edo period in Japan | 1603/1868 | Edo period
the Weimar Republic | 1918-11-09/1933-03-23 | Weimar Republic
martial law in Poland in the 1980s | 1981-12-13/1983-07-22 | Martial law in Poland
the blockage of the Suez Canal by the Ever Given | 2021-03-23/2021-03-29 | 2021 Suez Canal obstruction
the global health emergency for COVID-19 | 2020-01-30/2023-05-05 | COVID-19 pandemic
the government shutdown of 2018 and 2019 in the United States | 2018-12-22/2019-01-25 | 2018–2019 United States federal government shutdown
the first ever modern Olympic Games, in Athens | 1896-04-06/1896-04-15 | 1896 Summer Olympics
the Olympic Games of 1908 in London | 1908-04-27/1908-10-31 | 1908 Summer Olympics
the first football World Cup, in Uruguay | 1930-07-13/1930-07-30 | 1930 FIFA World Cup
the marriage of Napoleon and Joséphine | 1796-03-09/1810-01-10 | Empress Joséphine
the marriage of Charles and Diana | 1981-07-29/1996-08-28 | Diana~ Princess of Wales, Wedding of Prince Charles and Lady Diana Spencer
the war between Britain and France that is called the Seven Years' War | 1756-05-17/1763-02-15 | Seven Years' War
the First Punic War between Rome and Carthage | -264/-241 | First Punic War
the Peloponnesian War between Athens and Sparta | -431/-404 | Peloponnesian War
the Wars of the Roses in England | 1455-05-22/1487-06-16 | Wars of the Roses
the English Civil War | 1642-08-22/1651-09-03 | English Civil War
the War of 1812 between the United States and Britain | 1812-06-18/1815-02-17 | War of 1812
the Mexican Revolution | 1910-11-20/1920-12-01 | Mexican Revolution
the Meiji era in Japan | 1868-10-23/1912-07-30 | Meiji era
the Prague Spring | 1968-01-05/1968-08-21 | Prague Spring
the Klondike Gold Rush | 1896/1899 | Klondike Gold Rush
the Orange Revolution in Ukraine | 2004-11-22/2005-01-23 | Orange Revolution
the miners' strike in Britain in the 1980s | 1984-03-06/1985-03-03 | 1984–1985 United Kingdom miners' strike
# state | How long did {} exist?
the Berlin Wall | 1961-08-13/1989-11-09 | Berlin Wall
the Soviet Union | 1922-12-30/1991-12-26 | Soviet Union
East Germany | 1949-10-07/1990-10-03 | East Germany
Czechoslovakia, not counting World War II | 1918-10-28/1992-12-31 | Czechoslovakia
Austria-Hungary | 1867-03-30/1918-10-31 | Austria-Hungary
the Confederate States of America | 1861-02-08/1865-05-05 | Confederate States of America
the Republic of Texas | 1836-03-02/1846-02-19 | Republic of Texas
the Warsaw Pact | 1955-05-14/1991-07-01 | Warsaw Pact
the League of Nations | 1920-01-10/1946-04-18 | League of Nations
the Knights Templar | 1119/1312 | Knights Templar
the Pony Express | 1860-04-03/1861-10-26 | Pony Express
the East India Company of the British | 1600-12-31/1874-06-01 | East India Company
the prison on Alcatraz | 1934-08-11/1963-03-21 | Alcatraz Federal Penitentiary
the original World Trade Center, from its opening | 1973-04-04/2001-09-11 | World Trade Center (1973–2001)
the Polish–Lithuanian Commonwealth | 1569-07-01/1795-10-24 | Polish–Lithuanian Commonwealth
the Duchy of Warsaw | 1807-06-09/1815-06-09 | Duchy of Warsaw
the Beatles, as a band | 1960/1970 | The Beatles
the network Vine, from its start until uploads ended | 2013-01-24/2017-01-17 | Vine (service)
the Crystal Palace in London | 1851-05-01/1936-11-30 | The Crystal Palace
the first Globe Theatre of Shakespeare, until it burned down | 1599/1613-06-29 | Globe Theatre
the airship Hindenburg, from its first flight | 1936-03-04/1937-05-06 | LZ 129 Hindenburg
the space station Mir | 1986-02-20/2001-03-23 | Mir
the space station Skylab | 1973-05-14/1979-07-11 | Skylab
passenger flights with the Concorde | 1976-01-21/2003-10-24 | Concorde
# reign | How long was {}?
Elizabeth II the queen | 1952-02-06/2022-09-08 | Elizabeth II
Queen Victoria on the throne | 1837-06-20/1901-01-22 | Queen Victoria
Louis XIV the king of France | 1643-05-14/1715-09-01 | Louis XIV
Elizabeth I the queen of England | 1558-11-17/1603-03-24 | Elizabeth I
Henry VIII the king of England | 1509-04-22/1547-01-28 | Henry VIII
Edward VIII the king, until he gave up the throne | 1936-01-20/1936-12-11 | Edward VIII
Napoleon the emperor, the first time | 1804-05-18/1814-04-06 | Napoleon
Catherine the Great on the throne of Russia | 1762-07-09/1796-11-17 | Catherine the Great
Nicholas II the last tsar of Russia | 1894-11-01/1917-03-15 | Nicholas II
Franz Joseph I the emperor of Austria | 1848-12-02/1916-11-21 | Franz Joseph I of Austria
Hirohito the emperor of Japan | 1926-12-25/1989-01-07 | Hirohito
Puyi the last emperor of China, as a child | 1908-12-02/1912-02-12 | Puyi
Nero the emperor of Rome | 54-10-13/68-06-09 | Nero
Augustus the emperor of Rome | -27-01-16/14-08-19 | Augustus
Caligula the emperor of Rome | 37-03-16/41-01-24 | Caligula
Marcus Aurelius the emperor of Rome | 161-03-07/180-03-17 | Marcus Aurelius
Julius Caesar the dictator, from crossing the Rubicon to his murder | -49-01-10/-44-03-15 | Julius Caesar, Crossing the Rubicon
Cleopatra on the throne of Egypt | -51/-30-08-10 | Cleopatra
Tutankhamun the pharaoh | -1332/-1323 | Tutankhamun
Abraham Lincoln the president | 1861-03-04/1865-04-15 | Abraham Lincoln
Franklin D. Roosevelt the president | 1933-03-04/1945-04-12 | Franklin D. Roosevelt
John F. Kennedy the president | 1961-01-20/1963-11-22 | John F. Kennedy
William Henry Harrison the president, the shortest time of all | 1841-03-04/1841-04-04 | William Henry Harrison
Richard Nixon the president | 1969-01-20/1974-08-09 | Richard Nixon
Margaret Thatcher the prime minister | 1979-05-04/1990-11-28 | Margaret Thatcher
Winston Churchill the prime minister, during the war | 1940-05-10/1945-07-26 | Winston Churchill
Liz Truss the prime minister | 2022-09-06/2022-10-25 | Liz Truss
Angela Merkel the chancellor of Germany | 2005-11-22/2021-12-08 | Angela Merkel
Fidel Castro in power in Cuba | 1959-02-16/2008-02-24 | Fidel Castro
John Paul II the pope | 1978-10-16/2005-04-02 | Pope John Paul II
John Paul I the pope | 1978-08-26/1978-09-28 | Pope John Paul I
Benedict XVI the pope | 2005-04-19/2013-02-28 | Pope Benedict XVI
Francis the pope | 2013-03-13/2025-04-21 | Pope Francis
Nelson Mandela in prison | 1962-08-05/1990-02-11 | Nelson Mandela
Nelson Mandela the president of South Africa | 1994-05-10/1999-06-14 | Nelson Mandela
Lech Wałęsa the president of Poland | 1990-12-22/1995-12-22 | Lech Wałęsa
Mikhail Gorbachev in charge of the Soviet Union | 1985-03-11/1991-12-25 | Mikhail Gorbachev
Lady Jane Grey the queen of England | 1553-07-10/1553-07-19 | Lady Jane Grey
Marie Antoinette the queen of France | 1774-05-10/1792-09-21 | Marie Antoinette
Alex Ferguson the manager of Manchester United | 1986-11-06/2013-05-19 | Alex Ferguson
Joe Louis the heavyweight champion of boxing | 1937-06-22/1949-03-01 | Joe Louis
Napoleon on Saint Helena, until his death | 1815-10-15/1821-05-05 | Napoleon
Anne Frank hiding in the secret annex | 1942-07-06/1944-08-04 | Anne Frank
Hiroo Onoda fighting in the jungle, not knowing that World War II was over | 1945-09-02/1974-03-09 | Hiroo Onoda, World War II
Julian Assange in the embassy of Ecuador | 2012-06-19/2019-04-11 | Julian Assange
the Mona Lisa missing after it was stolen | 1911-08-21/1913-12 | Mona Lisa
Robert Falcon Scott away from Cape Evans, on the way to the South Pole and until his death | 1911-11-01/1912-03-29 | Terra Nova Expedition
# life | How long did {} live?
Wolfgang Amadeus Mozart | 1756-01-27/1791-12-05 | Wolfgang Amadeus Mozart
Ludwig van Beethoven | 1770-12-17/1827-03-26 | Ludwig van Beethoven
Frédéric Chopin | 1810-03-01/1849-10-17 | Frédéric Chopin
Johann Sebastian Bach | 1685-03-31/1750-07-28 | Johann Sebastian Bach
Leonardo da Vinci | 1452-04-15/1519-05-02 | Leonardo da Vinci
Michelangelo | 1475-03-06/1564-02-18 | Michelangelo
Vincent van Gogh | 1853-03-30/1890-07-29 | Vincent van Gogh
Pablo Picasso | 1881-10-25/1973-04-08 | Pablo Picasso
Claude Monet | 1840-11-14/1926-12-05 | Claude Monet
Frida Kahlo | 1907-07-06/1954-07-13 | Frida Kahlo
William Shakespeare | 1564-04-23/1616-04-23 | William Shakespeare
Agatha Christie | 1890-09-15/1976-01-12 | Agatha Christie
Jane Austen | 1775-12-16/1817-07-18 | Jane Austen
Charles Dickens | 1812-02-07/1870-06-09 | Charles Dickens
Mark Twain | 1835-11-30/1910-04-21 | Mark Twain
J. R. R. Tolkien | 1892-01-03/1973-09-02 | J. R. R. Tolkien
Albert Einstein | 1879-03-14/1955-04-18 | Albert Einstein
Isaac Newton | 1643-01-04/1727-03-31 | Isaac Newton
Galileo Galilei | 1564-02-15/1642-01-08 | Galileo Galilei
Nicolaus Copernicus | 1473-02-19/1543-05-24 | Nicolaus Copernicus
Marie Curie | 1867-11-07/1934-07-04 | Marie Curie
Charles Darwin | 1809-02-12/1882-04-19 | Charles Darwin
Nikola Tesla | 1856-07-10/1943-01-07 | Nikola Tesla
Thomas Edison | 1847-02-11/1931-10-18 | Thomas Edison
Stephen Hawking | 1942-01-08/2018-03-14 | Stephen Hawking
Alan Turing | 1912-06-23/1954-06-07 | Alan Turing
Mahatma Gandhi | 1869-10-02/1948-01-30 | Mahatma Gandhi
Martin Luther King Jr. | 1929-01-15/1968-04-04 | Martin Luther King Jr.
Alexander the Great | -356-07-20/-323-06-10 | Alexander the Great
Julius Caesar | -100-07-12/-44-03-15 | Julius Caesar
Cleopatra | -69/-30-08-10 | Cleopatra
Joan of Arc | 1412/1431-05-30 | Joan of Arc
Napoleon | 1769-08-15/1821-05-05 | Napoleon
George Washington | 1732-02-22/1799-12-14 | George Washington
Che Guevara | 1928-06-14/1967-10-09 | Che Guevara
Marilyn Monroe | 1926-06-01/1962-08-04 | Marilyn Monroe
Elvis Presley | 1935-01-08/1977-08-16 | Elvis Presley
John Lennon | 1940-10-09/1980-12-08 | John Lennon
Freddie Mercury | 1946-09-05/1991-11-24 | Freddie Mercury
Kurt Cobain | 1967-02-20/1994-04-05 | Kurt Cobain
Amy Winehouse | 1983-09-14/2011-07-23 | Amy Winehouse
Bob Marley | 1945-02-06/1981-05-11 | Bob Marley
David Bowie | 1947-01-08/2016-01-10 | David Bowie
Michael Jackson | 1958-08-29/2009-06-25 | Michael Jackson
Louis Armstrong | 1901-08-04/1971-07-06 | Louis Armstrong
Bruce Lee | 1940-11-27/1973-07-20 | Bruce Lee
James Dean | 1931-02-08/1955-09-30 | James Dean
Charlie Chaplin | 1889-04-16/1977-12-25 | Charlie Chaplin
Walt Disney | 1901-12-05/1966-12-15 | Walt Disney
Alfred Hitchcock | 1899-08-13/1980-04-29 | Alfred Hitchcock
Audrey Hepburn | 1929-05-04/1993-01-20 | Audrey Hepburn
Princess Diana | 1961-07-01/1997-08-31 | Diana~ Princess of Wales
Steve Jobs | 1955-02-24/2011-10-05 | Steve Jobs
Yuri Gagarin | 1934-03-09/1968-03-27 | Yuri Gagarin
Neil Armstrong | 1930-08-05/2012-08-25 | Neil Armstrong
Amelia Earhart, until she disappeared | 1897-07-24/1937-07-02 | Amelia Earhart
Pelé | 1940-10-23/2022-12-29 | Pelé
Diego Maradona | 1960-10-30/2020-11-25 | Diego Maradona
Muhammad Ali | 1942-01-17/2016-06-03 | Muhammad Ali
Ayrton Senna | 1960-03-21/1994-05-01 | Ayrton Senna
Anne Frank | 1929-06-12/1945-02 | Anne Frank
Jeanne Calment, the oldest person ever | 1875-02-21/1997-08-04 | Jeanne Calment
Billy the Kid | 1859-09-17/1881-07-14 | Billy the Kid
Al Capone | 1899-01-17/1947-01-25 | Al Capone
Dolly the sheep | 1996-07-05/2003-02-14 | Dolly (sheep)
the giant tortoise Lonesome George, as people think | 1910/2012-06-24 | Lonesome George
Creme Puff, the oldest cat ever | 1967-08-03/2005-08-06 | Creme Puff (cat)
the dog Laika | 1954/1957-11-03 | Laika
`
